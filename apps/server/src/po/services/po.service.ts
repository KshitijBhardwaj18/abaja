import {
	BadRequestException,
	ConflictException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import {
	AuditLogCategory,
	type POStatus,
	Prisma,
	RequisitionStatus,
} from '@repo/db';
import { DesignationNameEnum, PoAuditActivity } from '@repo/enums';
import type { AuditFieldChange } from '@repo/types';
import { AuditEmitter } from 'src/audit-logs/audit-emitter.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { resolveHandlerScope } from 'src/requisition/utils/resolve-handler-scope';
import { UpdatePoDto } from '../dto/update-po.dto';
import { formatSupplierAddress } from '../utils/format-supplier-address';
import { buildPoAccessWhere } from '../utils/po-access-where';

// A PO can only be created once Purchase Head has approved and the
// requisition has moved into sourcing — mirrors the frontend PO tab lock.
const PO_ELIGIBLE_STATUSES: RequisitionStatus[] = [
	RequisitionStatus.SOURCING,
	RequisitionStatus.COMPARISON,
	RequisitionStatus.ORDERED,
	RequisitionStatus.CLOSED,
];

@Injectable()
export class PoService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditEmitter: AuditEmitter
	) {}

	private emitAudit(params: {
		requestId: string;
		actorId: string;
		activity: PoAuditActivity;
		changes?: AuditFieldChange[];
		description?: string;
	}) {
		this.auditEmitter.emit({
			entity: AuditLogCategory.REQUEST,
			activity: params.activity,
			requestId: params.requestId,
			performedByUserId: params.actorId,
			meta: params.changes,
			description: params.description,
		});
	}

	/**
	 * A Procurement Handler can only create a PO for line items assigned to
	 * them (or if they're the requisition's default handler). Purchase Head
	 * and other roles are unrestricted.
	 */
	private async verifyCanManageLines(
		requestId: string,
		userId: string,
		lineIds: string[]
	) {
		const requisition = await this.prisma.requisition.findUnique({
			where: { id: requestId },
			select: { purchaseHeadId: true, procurementHandlerId: true },
		});
		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		if (
			userId === requisition.purchaseHeadId ||
			userId === requisition.procurementHandlerId
		) {
			return;
		}

		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			include: { designation: true },
		});
		if (user?.designation?.name !== DesignationNameEnum.PROCUREMENT_HANDLER) {
			return;
		}

		const ownedCount = await this.prisma.requisitionLineItem.count({
			where: {
				id: { in: lineIds },
				requisitionId: requestId,
				handlerId: userId,
			},
		});
		if (ownedCount !== lineIds.length) {
			throw new ForbiddenException(
				'You can only create a purchase order for items assigned to you'
			);
		}
	}

	/**
	 * Same ownership rule as verifyCanManageLines, but for an existing PO —
	 * resolves its requisition and line items, then delegates. Used by every
	 * PO mutation (update, submit, resubmit, send, cancel), not just creation,
	 * so a handler can't manage a PO for lines they were never assigned to.
	 */
	async verifyCanManagePo(poId: string, userId: string) {
		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			select: {
				requisitionId: true,
				polines: { select: { requisitionLineId: true } },
			},
		});
		if (!po) {
			throw new NotFoundException('Purchase order not found');
		}

		await this.verifyCanManageLines(
			po.requisitionId,
			userId,
			po.polines.map((l) => l.requisitionLineId)
		);
	}

	/**
	 * A new PO defaults its header/footer/stamp to the requisition's own
	 * organisation. Shared by both PO creation paths (RFQ-based and local) so
	 * the default logic only lives in one place.
	 */
	private defaultOrgAssetConnections(
		organisationId: string | null | undefined
	) {
		if (!organisationId) return {};
		return {
			letterheadOrganisation: { connect: { id: organisationId } },
			footerOrganisation: { connect: { id: organisationId } },
			stampOrganisation: { connect: { id: organisationId } },
		};
	}

	async getPosForShipmentsPage(userId: string) {
		const accessWhere = await buildPoAccessWhere(this.prisma, userId);
		return this.prisma.purchaseOrder.findMany({
			where: {
				AND: [
					{ freightRequests: null },
					// A PO just needs to exist to start arranging freight for it -
					// not specifically be sent to the supplier yet. Only a cancelled
					// PO (nothing left to ship) is excluded.
					{ status: { not: 'CANCELLED' } },
					accessWhere,
				],
			},
			select: {
				id: true,
				poNumber: true,
				toSupplier: true,
				deliveryTo: true,
				requisitionNumber: true,
				requisition: {
					select: {
						organisationId: true,
						organisation: {
							select: { id: true, name: true, code: true, address: true },
						},
					},
				},
				polines: {
					orderBy: { srNo: 'asc' },
					select: {
						id: true,
						productName: true,
						hsCode: true,
						quantity: true,
						srNo: true,
						requisitionLine: { select: { uom: true } },
					},
				},
			},
			orderBy: { createdAt: 'desc' },
		});
	}

	// Unlike the shipments page's list, invoicing doesn't care whether
	// freight has been arranged yet - a PO is typically only ready to
	// invoice *after* it's shipped, which is exactly what the shipments-page
	// filter (freightRequests: null) excludes, so that list can't be reused
	// here.
	async getPosForBilling(userId: string) {
		const accessWhere = await buildPoAccessWhere(this.prisma, userId);
		return this.prisma.purchaseOrder.findMany({
			where: {
				AND: [{ status: { not: 'CANCELLED' } }, accessWhere],
			},
			select: {
				id: true,
				poNumber: true,
				toSupplier: true,
				deliveryTo: true,
				requisitionNumber: true,
				requisition: {
					select: {
						organisationId: true,
						organisation: {
							select: { id: true, name: true, code: true, address: true },
						},
					},
				},
				polines: {
					orderBy: { srNo: 'asc' },
					select: {
						id: true,
						productName: true,
						hsCode: true,
						quantity: true,
						srNo: true,
						requisitionLine: { select: { uom: true } },
					},
				},
			},
			orderBy: { createdAt: 'desc' },
		});
	}

	async getAwardedSuppliers(requestId: string, userId: string) {
		const requisition = await this.prisma.requisition.findUnique({
			where: { id: requestId },
			select: {
				purchaseHeadId: true,
				requestedById: true,
				factoryManagerId: true,
				procurementHandlerId: true,
			},
		});
		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		const scopedToHandlerId = await resolveHandlerScope(
			this.prisma,
			requisition,
			userId
		);

		const rfqSuppliers = await this.prisma.rfqSupplier.findMany({
			where: {
				rfq: { requisitionId: requestId },
				rewardedSupplier: {
					some: {
						awardedStatus: 'APPROVED',
						item: {
							purchaseType: 'IMPORT',
							...(scopedToHandlerId ? { handlerId: scopedToHandlerId } : {}),
						},
					},
				},
			},
			select: {
				id: true,
				supplier: { select: { id: true, name: true, code: true } },
			},
		});

		return rfqSuppliers.map((s) => ({
			rfqSupplierId: s.id,
			supplier: s.supplier,
		}));
	}

	async createPurchaseOrder(
		requestId: string,
		supplierId: string,
		userId: string
	) {
		const result = await this.prisma.$transaction(async (tx) => {
			const rfqSupplier = await tx.rfqSupplier.findUnique({
				where: { id: supplierId },
				include: {
					rfq: { select: { id: true, requisitionId: true, rfqNumber: true } },
					supplier: {
						select: {
							id: true,
							name: true,
							addresses: { where: { isDefault: true }, take: 1 },
						},
					},
					rewardedSupplier: {
						include: {
							item: {
								select: {
									id: true,
									itemName: true,
									itemHSCode: true,
									quantity: true,
									uom: true,
									needByDate: true,
								},
							},
						},
					},
					rfqSupplierItems: {
						select: {
							rfqLineId: true,
							unitPrice: true,
							taxPct: true,
						},
					},
					purchaseOrders: {
						where: { status: { not: 'CANCELLED' } },
						select: { id: true },
					},
				},
			});

			if (!rfqSupplier) {
				throw new NotFoundException('Supplier not found');
			}

			if (rfqSupplier.rfq.requisitionId !== requestId) {
				throw new NotFoundException(
					'Supplier does not belong to this requisition'
				);
			}

			if (rfqSupplier.purchaseOrders.length > 0) {
				throw new ConflictException(
					'A purchase order already exists for this supplier'
				);
			}

			if (rfqSupplier.rewardedSupplier.length === 0) {
				throw new ConflictException('No awarded line items for this supplier');
			}

			const requisition = await tx.requisition.findUniqueOrThrow({
				where: { id: requestId },
				select: {
					requisitionNumber: true,
					organisationId: true,
					organisation: { select: { name: true, address: true } },
					status: true,
				},
			});

			if (!PO_ELIGIBLE_STATUSES.includes(requisition.status)) {
				throw new BadRequestException(
					'Purchase order can only be created after Purchase Head approval'
				);
			}

			const poNumber = await this.generatePoNumber(tx);

			const quotesByLine = new Map(
				rfqSupplier.rfqSupplierItems.map((q) => [q.rfqLineId, q])
			);

			const lineItems: Prisma.POLineItemCreateWithoutPurchaseOrderInput[] =
				rfqSupplier.rewardedSupplier.map((line, i) => {
					const quote = quotesByLine.get(line.id);
					const unitRate = quote?.unitPrice ?? new Prisma.Decimal(0);
					const vatPct = quote?.taxPct ?? null;
					const quantity = line.item.quantity;
					const base = quantity.mul(unitRate);
					const lineTotal = vatPct
						? base.mul(new Prisma.Decimal(1).add(vatPct.div(100)))
						: base;

					return {
						rfqLine: { connect: { id: line.id } },
						requisitionLine: { connect: { id: line.item.id } },
						srNo: i + 1,
						productName: line.item.itemName,
						hsCode: line.item.itemHSCode,
						needByDate: line.item.needByDate,
						quantity,
						unitRate,
						vatPct,
						lineTotal,
					};
				});

			const subtotal = lineItems.reduce((sum, l) => {
				const base = (l.quantity as Prisma.Decimal).mul(
					l.unitRate as Prisma.Decimal
				);
				return sum.add(base);
			}, new Prisma.Decimal(0));

			const vatAmount = lineItems.reduce((sum, l) => {
				const base = (l.quantity as Prisma.Decimal).mul(
					l.unitRate as Prisma.Decimal
				);
				const vat = l.vatPct
					? base.mul((l.vatPct as Prisma.Decimal).div(100))
					: new Prisma.Decimal(0);
				return sum.add(vat);
			}, new Prisma.Decimal(0));

			const totalAmount = subtotal.add(vatAmount);

			const po = await tx.purchaseOrder.create({
				data: {
					poNumber,
					requisitionNumber: requisition.requisitionNumber,
					requisition: { connect: { id: requestId } },
					rfq: { connect: { id: rfqSupplier.rfq.id } },
					supplier: { connect: { id: supplierId } },
					masterSupplier: { connect: { id: rfqSupplier.supplier.id } },
					...this.defaultOrgAssetConnections(requisition.organisationId),
					poDate: new Date(),
					currency: rfqSupplier.currency,
					correspondenceOrgName: requisition.organisation?.name,
					correspondenceAddress: requisition.organisation?.address,
					toSupplier: rfqSupplier.supplier.name,
					toSupplierAddress: formatSupplierAddress(
						rfqSupplier.supplier.addresses[0]
					),
					subtotal,
					vatAmount,
					totalAmount,
					poCreatedBy: { connect: { id: userId } },
					polines: { create: lineItems },
				},
				...this.poInclude,
			});

			return { po, rfqNumber: rfqSupplier.rfq.rfqNumber };
		});

		this.emitAudit({
			requestId,
			actorId: userId,
			activity: PoAuditActivity.PO_CREATED,
			changes: [{ field: 'poNumber', from: null, to: result.po.poNumber }],
			description: `PO ${result.po.poNumber} created from RFQ ${result.rfqNumber}`,
		});

		return result.po;
	}

	async createLocalPurchaseOrder(
		requestId: string,
		userId: string,
		lineIds: string[],
		purchaseType: 'LOCAL' | 'IMPORT' = 'LOCAL'
	) {
		await this.verifyCanManageLines(requestId, userId, lineIds);

		const po = await this.prisma.$transaction(async (tx) => {
			const requisition = await tx.requisition.findUnique({
				where: { id: requestId },
				select: {
					requisitionNumber: true,
					organisationId: true,
					organisation: { select: { name: true, address: true } },
					status: true,
					lines: {
						where: {
							id: { in: lineIds },
							status: { not: 'CANCELLED' },
							purchaseType,
							// A cancelled PO's line item stays as history - it must
							// not block this line from getting a fresh local PO.
							polines: {
								none: { purchaseOrder: { status: { not: 'CANCELLED' } } },
							},
						},
						select: {
							id: true,
							itemName: true,
							itemHSCode: true,
							quantity: true,
							uom: true,
							needByDate: true,
							rfqLineItem: {
								select: {
									id: true,
									awardedStatus: true,
									rewardedSupplierId: true,
									rewardedSupplier: {
										select: {
											id: true,
											rfqId: true,
											currency: true,
											supplier: {
												select: {
													id: true,
													name: true,
													addresses: { where: { isDefault: true }, take: 1 },
												},
											},
											rfqSupplierItems: {
												select: {
													rfqLineId: true,
													unitPrice: true,
													taxPct: true,
												},
											},
										},
									},
								},
							},
						},
					},
				},
			});

			if (!requisition) {
				throw new NotFoundException('Requisition not found');
			}

			if (!PO_ELIGIBLE_STATUSES.includes(requisition.status)) {
				throw new BadRequestException(
					'Purchase order can only be created after Purchase Head approval'
				);
			}

			if (requisition.lines.length !== lineIds.length) {
				throw new ConflictException(
					'One or more selected items are not eligible for a local purchase order'
				);
			}

			const poNumber = await this.generatePoNumber(tx);

			// A local line can now be awarded a supplier too (local items can go
			// through RFQ/comparison just like import ones) — if every selected
			// line shares the same awarded supplier, carry that through to the PO
			// instead of leaving it blank for the user to re-enter manually.
			const awardedSupplierIds = new Set(
				requisition.lines
					.map((l) => l.rfqLineItem?.rewardedSupplier?.id)
					.filter((id): id is string => !!id)
			);
			const singleAward =
				awardedSupplierIds.size === 1
					? requisition.lines.find((l) => l.rfqLineItem?.rewardedSupplier?.id)
							?.rfqLineItem?.rewardedSupplier
					: undefined;

			const lineItems: Prisma.POLineItemCreateWithoutPurchaseOrderInput[] =
				requisition.lines.map((line, i) => {
					const award = singleAward
						? line.rfqLineItem?.rewardedSupplier
						: undefined;
					const quote = award?.rfqSupplierItems.find(
						(q) => q.rfqLineId === line.rfqLineItem?.id
					);
					const unitRate = quote?.unitPrice ?? new Prisma.Decimal(0);
					const vatPct = quote?.taxPct ?? null;
					const base = line.quantity.mul(unitRate);
					const lineTotal = vatPct
						? base.mul(new Prisma.Decimal(1).add(vatPct.div(100)))
						: base;

					return {
						...(line.rfqLineItem && {
							rfqLine: { connect: { id: line.rfqLineItem.id } },
						}),
						requisitionLine: { connect: { id: line.id } },
						srNo: i + 1,
						productName: line.itemName,
						hsCode: line.itemHSCode,
						needByDate: line.needByDate,
						quantity: line.quantity,
						unitRate,
						vatPct,
						lineTotal,
					};
				});

			const subtotal = lineItems.reduce(
				(sum, l) =>
					sum.add(
						(l.quantity as Prisma.Decimal).mul(l.unitRate as Prisma.Decimal)
					),
				new Prisma.Decimal(0)
			);
			const vatAmount = lineItems.reduce((sum, l) => {
				const base = (l.quantity as Prisma.Decimal).mul(
					l.unitRate as Prisma.Decimal
				);
				const vat = l.vatPct
					? base.mul((l.vatPct as Prisma.Decimal).div(100))
					: new Prisma.Decimal(0);
				return sum.add(vat);
			}, new Prisma.Decimal(0));
			const totalAmount = subtotal.add(vatAmount);

			const po = await tx.purchaseOrder.create({
				data: {
					poNumber,
					requisitionNumber: requisition.requisitionNumber,
					requisition: { connect: { id: requestId } },
					...(singleAward && { rfq: { connect: { id: singleAward.rfqId } } }),
					...(singleAward && {
						supplier: { connect: { id: singleAward.id } },
						masterSupplier: { connect: { id: singleAward.supplier.id } },
					}),
					...this.defaultOrgAssetConnections(requisition.organisationId),
					poDate: new Date(),
					currency: singleAward?.currency ?? 'OMR',
					correspondenceOrgName: requisition.organisation?.name,
					correspondenceAddress: requisition.organisation?.address,
					toSupplier: singleAward?.supplier.name,
					toSupplierAddress: singleAward
						? formatSupplierAddress(singleAward.supplier.addresses[0])
						: undefined,
					subtotal,
					vatAmount,
					totalAmount,
					poCreatedBy: { connect: { id: userId } },
					polines: { create: lineItems },
				},
				...this.poInclude,
			});

			return po;
		});

		this.emitAudit({
			requestId,
			actorId: userId,
			activity: PoAuditActivity.PO_CREATED,
			changes: [{ field: 'poNumber', from: null, to: po.poNumber }],
			description: `Local PO ${po.poNumber} created`,
		});

		return po;
	}

	async getPosByRequisition(requisitionId: string, userId: string) {
		const requisition = await this.prisma.requisition.findUnique({
			where: { id: requisitionId },
			select: {
				purchaseHeadId: true,
				requestedById: true,
				factoryManagerId: true,
				procurementHandlerId: true,
			},
		});

		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		const scopedToHandlerId = await resolveHandlerScope(
			this.prisma,
			requisition,
			userId
		);

		const purchaseOrders = await this.prisma.purchaseOrder.findMany({
			where: { requisitionId },
			include: {
				polines: {
					orderBy: { srNo: 'asc' },
					include: {
						requisitionLine: { select: { uom: true, handlerId: true } },
					},
				},
				poCreatedBy: { select: { id: true, name: true } },
				poApprovedBy: { select: { id: true, name: true } },
				supplier: {
					include: {
						supplier: { select: { id: true, name: true, code: true } },
					},
				},
				masterSupplier: { select: { id: true, name: true, code: true } },
			},
			orderBy: { createdAt: 'asc' },
		});

		if (!scopedToHandlerId) return purchaseOrders;

		return purchaseOrders
			.map((po) => ({
				...po,
				polines: po.polines.filter(
					(l) => l.requisitionLine?.handlerId === scopedToHandlerId
				),
			}))
			.filter((po) => po.polines.length > 0);
	}

	async getPurchaseOrder(poId: string, userId: string) {
		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			...this.poInclude,
		});

		if (!po) {
			throw new NotFoundException('Purchase order not found');
		}

		const requisition = await this.prisma.requisition.findUnique({
			where: { id: po.requisitionId },
			select: {
				purchaseHeadId: true,
				requestedById: true,
				factoryManagerId: true,
				procurementHandlerId: true,
			},
		});
		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		const scopedToHandlerId = await resolveHandlerScope(
			this.prisma,
			requisition,
			userId
		);
		if (!scopedToHandlerId) return po;

		const visiblePolines = po.polines.filter(
			(l) => l.requisitionLine?.handlerId === scopedToHandlerId
		);
		if (visiblePolines.length === 0) {
			throw new NotFoundException('Purchase order not found');
		}

		return { ...po, polines: visiblePolines };
	}

	async updatePurchaseOrder(poId: string, userId: string, dto: UpdatePoDto) {
		await this.verifyCanManagePo(poId, userId);

		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			select: {
				id: true,
				status: true,
				supplierDiscountPercentage: true,
				masterSupplierId: true,
				poNumber: true,
				requisitionId: true,
			},
		});

		if (!po) {
			throw new NotFoundException('Purchase order not found');
		}

		if (po.status === 'ACKNOWLEDGED' || po.status === 'CANCELLED') {
			throw new ConflictException(
				'Cannot edit a purchase order that is acknowledged or cancelled'
			);
		}

		const { lineItems, additionalCharges, ...poData } = dto;

		const updateData: Record<string, unknown> = {};

		if (poData.poDate) updateData.poDate = new Date(poData.poDate);
		if (poData.deliveryRequiredBy)
			updateData.deliveryRequiredBy = new Date(poData.deliveryRequiredBy);
		if (poData.isoDocumentRef !== undefined)
			updateData.isoDocumentRef = poData.isoDocumentRef;
		// Footer and stamp always mirror the letterhead organisation — there's
		// no independent DTO field for them, so both are derived here whenever
		// the letterhead changes.
		if (poData.letterheadOrganisationId !== undefined) {
			updateData.letterheadOrganisationId = poData.letterheadOrganisationId;
			updateData.footerOrganisationId = poData.letterheadOrganisationId;
			updateData.stampOrganisationId = poData.letterheadOrganisationId;
		}
		if (poData.currency !== undefined) updateData.currency = poData.currency;
		if (poData.rateToOmanRial !== undefined)
			updateData.rateToOmanRial = poData.rateToOmanRial;
		if (poData.toSupplier !== undefined)
			updateData.toSupplier = poData.toSupplier;
		if (poData.toSupplierAddress !== undefined)
			updateData.toSupplierAddress = poData.toSupplierAddress;
		// masterSupplierId only re-derives toSupplier/toSupplierAddress from
		// master data when the linked supplier actually CHANGES - every save
		// resends the current masterSupplierId regardless of what else was
		// edited, so gating on `!== undefined` alone re-ran this on every
		// save and clobbered any manual edit the user just made to
		// toSupplierAddress (e.g. via the free-text field) with the
		// supplier's default address, even when the supplier itself hadn't
		// changed.
		if (
			poData.masterSupplierId !== undefined &&
			poData.masterSupplierId !== po.masterSupplierId
		) {
			updateData.masterSupplierId = poData.masterSupplierId || null;
			if (
				poData.masterSupplierId &&
				poData.masterSupplierId !== po.masterSupplierId
			) {
				const supplier = await this.prisma.supplier.findUnique({
					where: { id: poData.masterSupplierId },
					select: {
						name: true,
						addresses: { where: { isDefault: true }, take: 1 },
					},
				});
				if (!supplier) {
					throw new BadRequestException('Selected supplier not found');
				}
				updateData.toSupplier = supplier.name;
				updateData.toSupplierAddress = formatSupplierAddress(
					supplier.addresses[0]
				);
			}
		}
		if (poData.correspondenceOrgName !== undefined)
			updateData.correspondenceOrgName = poData.correspondenceOrgName;
		if (poData.correspondenceAddress !== undefined)
			updateData.correspondenceAddress = poData.correspondenceAddress;
		if (poData.deliveryTo !== undefined)
			updateData.deliveryTo = poData.deliveryTo;
		if (poData.subject !== undefined) updateData.subject = poData.subject;
		if (poData.supplierDiscountPercentage !== undefined)
			updateData.supplierDiscountPercentage = poData.supplierDiscountPercentage;
		if (poData.modeOfTransport !== undefined)
			updateData.modeOfTransport = poData.modeOfTransport || null;
		if (poData.deliveryTerms !== undefined)
			updateData.deliveryTerms = poData.deliveryTerms;
		if (poData.inspectionTerms !== undefined)
			updateData.inspectionTerms = poData.inspectionTerms;
		if (poData.paymentTerms !== undefined)
			updateData.paymentTerms = poData.paymentTerms;
		if (poData.confirmationWriteup !== undefined)
			updateData.confirmationWriteup = poData.confirmationWriteup;
		if (poData.termsAndConditions !== undefined)
			updateData.termsAndConditions = poData.termsAndConditions;
		if (poData.documentsRequired !== undefined)
			updateData.documentsRequired = poData.documentsRequired;

		const updated = await this.prisma.$transaction(async (tx) => {
			if (lineItems?.length) {
				const existingLineItems = await tx.pOLineItem.findMany({
					where: { id: { in: lineItems.map((line) => line.id) } },
				});
				const existingLineItemById = new Map(
					existingLineItems.map((item) => [item.id, item])
				);

				for (const line of lineItems) {
					const quantity = line.quantity
						? new Prisma.Decimal(line.quantity)
						: undefined;
					const unitRate = line.unitRate
						? new Prisma.Decimal(line.unitRate)
						: undefined;
					const vatPct =
						line.vatPct !== undefined
							? new Prisma.Decimal(line.vatPct)
							: undefined;

					const lineUpdate: Record<string, unknown> = {};
					if (line.productName !== undefined)
						lineUpdate.productName = line.productName;
					if (line.hsCode !== undefined) lineUpdate.hsCode = line.hsCode;
					if (line.needByDate !== undefined)
						lineUpdate.needByDate = line.needByDate
							? new Date(line.needByDate)
							: null;
					if (quantity) lineUpdate.quantity = quantity;
					if (unitRate) lineUpdate.unitRate = unitRate;
					if (vatPct !== undefined) lineUpdate.vatPct = vatPct;
					if (line.itemId !== undefined)
						lineUpdate.itemId = line.itemId || null;
					if (line.finishedProductNotes !== undefined)
						lineUpdate.finishedProductNotes = line.finishedProductNotes;
					if (line.importDocumentId !== undefined) {
						if (line.importDocumentId) {
							const document = await tx.importDocument.findUnique({
								where: { id: line.importDocumentId },
								select: { id: true },
							});
							if (!document)
								throw new NotFoundException('Import document not found');
						}
						lineUpdate.importDocumentId = line.importDocumentId;
					}

					if (quantity || unitRate || vatPct !== undefined) {
						const existing = existingLineItemById.get(line.id);
						if (!existing) {
							throw new NotFoundException(`PO line item ${line.id} not found`);
						}
						const q = quantity ?? existing.quantity;
						const r = unitRate ?? existing.unitRate;
						const v = vatPct ?? existing.vatPct ?? new Prisma.Decimal(0);
						const base = q.mul(r);
						lineUpdate.lineTotal = base.mul(
							new Prisma.Decimal(1).add(v.div(100))
						);
					}

					await tx.pOLineItem.update({
						where: { id: line.id },
						data: lineUpdate,
					});
				}
			}

			// Additional charges are a small, fully user-managed list (add/rename/
			// remove freely) - simplest correct approach is to replace the whole
			// set on every save rather than diffing by id.
			if (additionalCharges !== undefined) {
				await tx.pOAdditionalCharge.deleteMany({
					where: { purchaseOrderId: poId },
				});
				if (additionalCharges.length > 0) {
					await tx.pOAdditionalCharge.createMany({
						data: additionalCharges.map((charge, i) => ({
							purchaseOrderId: poId,
							srNo: i + 1,
							label: charge.label,
							amount: charge.amount,
						})),
					});
				}
			}

			// Recalculate totals
			const allLines = await tx.pOLineItem.findMany({
				where: { purchaseOrderId: poId },
			});

			const discount = new Prisma.Decimal(
				poData.supplierDiscountPercentage ?? po.supplierDiscountPercentage ?? 0
			);
			const discountMultiplier = new Prisma.Decimal(1).sub(discount.div(100));

			let subtotal = new Prisma.Decimal(0);
			let vatAmount = new Prisma.Decimal(0);
			for (const l of allLines) {
				const base = l.quantity.mul(l.unitRate).mul(discountMultiplier);
				subtotal = subtotal.add(base);
				const vat = l.vatPct
					? base.mul(l.vatPct.div(100))
					: new Prisma.Decimal(0);
				vatAmount = vatAmount.add(vat);
			}

			// Named extra costs (freight, packing, legalisation, etc.) sit on top
			// of subtotal + VAT - they're flat amounts, not subject to the
			// supplier discount or VAT themselves. When the request includes
			// additionalCharges, sum straight from the DTO instead of re-querying
			// what was just written above; otherwise the charges are unchanged,
			// so fetch them from the DB.
			const chargesTotal =
				additionalCharges !== undefined
					? additionalCharges.reduce(
							(sum, c) => sum.add(new Prisma.Decimal(c.amount)),
							new Prisma.Decimal(0)
						)
					: (
							await tx.pOAdditionalCharge.findMany({
								where: { purchaseOrderId: poId },
							})
						).reduce((sum, c) => sum.add(c.amount), new Prisma.Decimal(0));

			updateData.subtotal = subtotal;
			updateData.vatAmount = vatAmount;
			updateData.totalAmount = subtotal.add(vatAmount).add(chargesTotal);

			return tx.purchaseOrder.update({
				where: { id: poId },
				data: updateData,
				...this.poInclude,
			});
		});

		this.emitAudit({
			requestId: po.requisitionId,
			actorId: userId,
			activity: PoAuditActivity.PO_UPDATED,
			description: `PO ${po.poNumber} updated`,
		});

		return updated;
	}

	async submitForSignOff(poId: string, userId: string) {
		await this.verifyCanManagePo(poId, userId);
		const po = await this.transitionStatus(poId, 'DRAFT', 'PENDING_PH');
		this.emitAudit({
			requestId: po.requisitionId,
			actorId: userId,
			activity: PoAuditActivity.PO_SUBMITTED_TO_PH,
			description: 'Draft completed — awaiting sign-off',
		});
		return po;
	}

	async resubmitToPh(poId: string, userId: string) {
		await this.verifyCanManagePo(poId, userId);
		const po = await this.transitionStatus(
			poId,
			'RETURNED_BY_PH',
			'PENDING_PH'
		);
		this.emitAudit({
			requestId: po.requisitionId,
			actorId: userId,
			activity: PoAuditActivity.PO_RESUBMITTED,
			description: `PO ${po.poNumber} resubmitted for sign-off`,
		});
		return po;
	}

	async approvePo(poId: string, userId: string) {
		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			select: { status: true },
		});

		if (!po) throw new NotFoundException('Purchase order not found');
		if (po.status !== 'PENDING_PH') {
			throw new ConflictException(
				'Only POs awaiting Purchase Head approval can be approved'
			);
		}

		const updated = await this.prisma.purchaseOrder.update({
			where: { id: poId },
			data: {
				status: 'APPROVED',
				poApprovedBy: { connect: { id: userId } },
				approvedAt: new Date(),
			},
			...this.poInclude,
		});

		this.emitAudit({
			requestId: updated.requisitionId,
			actorId: userId,
			activity: PoAuditActivity.PO_SIGNED,
			description: 'Ready to send to the supplier',
		});

		return updated;
	}

	async returnPo(poId: string, reason: string, userId: string) {
		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			select: { status: true },
		});

		if (!po) throw new NotFoundException('Purchase order not found');
		if (po.status !== 'PENDING_PH') {
			throw new ConflictException(
				'Only POs awaiting Purchase Head can be returned'
			);
		}

		const updated = await this.prisma.purchaseOrder.update({
			where: { id: poId },
			data: { status: 'RETURNED_BY_PH', returnReason: reason },
			...this.poInclude,
		});

		this.emitAudit({
			requestId: updated.requisitionId,
			actorId: userId,
			activity: PoAuditActivity.PO_RETURNED,
			changes: [{ field: 'reason', from: null, to: reason }],
			description: `PO ${updated.poNumber} returned — ${reason}`,
		});

		return updated;
	}

	async sendToSupplier(poId: string, userId: string) {
		await this.verifyCanManagePo(poId, userId);

		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			select: { status: true },
		});

		if (!po) throw new NotFoundException('Purchase order not found');
		if (po.status !== 'APPROVED') {
			throw new ConflictException(
				'Only approved POs can be sent to the supplier'
			);
		}

		const updated = await this.prisma.purchaseOrder.update({
			where: { id: poId },
			data: { status: 'SENT', sentAt: new Date() },
			...this.poInclude,
		});

		// Description intentionally never includes the supplier's name/email -
		// this activity is visible to the Requester/Factory Manager restricted
		// audit view (REQUESTER_VISIBLE_ACTIVITIES), who should never see
		// supplier contact details.
		this.emitAudit({
			requestId: updated.requisitionId,
			actorId: userId,
			activity: PoAuditActivity.PO_SENT_TO_SUPPLIER,
			description: `PO ${updated.poNumber} sent to supplier`,
		});

		return updated;
	}

	async cancelPo(poId: string, userId: string) {
		await this.verifyCanManagePo(poId, userId);

		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			select: { status: true, requisitionId: true, poNumber: true },
		});

		if (!po) throw new NotFoundException('Purchase order not found');
		if (po.status === 'ACKNOWLEDGED') {
			throw new ConflictException(
				'Cannot cancel an acknowledged purchase order'
			);
		}

		// Cancelling keeps the PO (and its line items) as read-only history
		// instead of deleting it - same principle as line-item cancellation.
		await this.prisma.purchaseOrder.update({
			where: { id: poId },
			data: { status: 'CANCELLED' },
		});

		this.emitAudit({
			requestId: po.requisitionId,
			actorId: userId,
			activity: PoAuditActivity.PO_CANCELLED,
			description: `PO ${po.poNumber} cancelled`,
		});

		return { id: poId, requisitionId: po.requisitionId };
	}

	private get poInclude() {
		const organisationSelect = {
			select: {
				id: true,
				name: true,
				address: true,
				isoFormNumber: true,
				headerUrl: true,
				footerUrl: true,
				stampUrl: true,
			},
		};

		return {
			include: {
				polines: {
					orderBy: { srNo: 'asc' as const },
					include: {
						requisitionLine: {
							select: { uom: true, purchaseType: true, handlerId: true },
						},
					},
				},
				additionalCharges: {
					orderBy: { srNo: 'asc' as const },
				},
				requisition: {
					select: { organisation: organisationSelect },
				},
				letterheadOrganisation: organisationSelect,
				footerOrganisation: organisationSelect,
				stampOrganisation: organisationSelect,
				poCreatedBy: { select: { id: true, name: true } },
				poApprovedBy: { select: { id: true, name: true } },
				masterSupplier: { select: { id: true, name: true, code: true } },
			},
		};
	}

	private async transitionStatus(
		poId: string,
		fromStatus: POStatus,
		toStatus: POStatus
	) {
		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			select: { status: true },
		});

		if (!po) throw new NotFoundException('Purchase order not found');
		if (po.status !== fromStatus) {
			throw new ConflictException(
				`Cannot transition from ${po.status} to ${toStatus}`
			);
		}

		return this.prisma.purchaseOrder.update({
			where: { id: poId },
			data: { status: toStatus },
			...this.poInclude,
		});
	}

	private async generatePoNumber(
		tx: Prisma.TransactionClient
	): Promise<string> {
		const now = new Date();
		const yy = String(now.getFullYear()).slice(-2);
		const mm = String(now.getMonth() + 1).padStart(2, '0');
		const dd = String(now.getDate()).padStart(2, '0');
		const prefix = `PO-${yy}-${mm}${dd}-`;

		const lastPo = await tx.purchaseOrder.findFirst({
			where: { poNumber: { startsWith: prefix } },
			orderBy: { poNumber: 'desc' },
			select: { poNumber: true },
		});

		let seq = 1;
		if (lastPo) {
			const lastSeq = Number.parseInt(lastPo.poNumber.slice(prefix.length), 10);
			if (!Number.isNaN(lastSeq)) seq = lastSeq + 1;
		}

		return `${prefix}${String(seq).padStart(4, '0')}`;
	}
}
