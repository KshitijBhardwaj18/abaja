import {
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { type POStatus, Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdatePoDto } from '../dto/update-po.dto';

@Injectable()
export class PoService {
	constructor(private readonly prisma: PrismaService) {}

	async getAwardedSuppliers(requestId: string) {
		const rfqSuppliers = await this.prisma.rfqSupplier.findMany({
			where: {
				rfq: { requisitionId: requestId },
				rewardedSupplier: { some: { awardedStatus: 'APPROVED' } },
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
		return this.prisma.$transaction(async (tx) => {
			const rfqSupplier = await tx.rfqSupplier.findUnique({
				where: { id: supplierId },
				include: {
					rfq: { select: { id: true, requisitionId: true } },
					supplier: { select: { id: true, name: true } },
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
				select: { requisitionNumber: true },
			});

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
					poDate: new Date(),
					currency: rfqSupplier.currency,
					toSupplier: rfqSupplier.supplier.name,
					subtotal,
					vatAmount,
					totalAmount,
					poCreatedBy: { connect: { id: userId } },
					polines: { create: lineItems },
				},
				include: {
					polines: true,
				},
			});

			return po;
		});
	}

	async getPosByRequisition(requisitionId: string) {
		return this.prisma.purchaseOrder.findMany({
			where: { requisitionId },
			include: {
				polines: {
					orderBy: { srNo: 'asc' },
					include: { requisitionLine: { select: { uom: true } } },
				},
				poCreatedBy: { select: { id: true, name: true } },
				poApprovedBy: { select: { id: true, name: true } },
				supplier: {
					include: {
						supplier: { select: { id: true, name: true, code: true } },
					},
				},
			},
			orderBy: { createdAt: 'asc' },
		});
	}

	async getPurchaseOrder(poId: string) {
		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			include: {
				polines: {
					orderBy: { srNo: 'asc' },
					include: {
						requisitionLine: {
							select: { uom: true },
						},
					},
				},
				poCreatedBy: { select: { id: true, name: true } },
				poApprovedBy: { select: { id: true, name: true } },
			},
		});

		if (!po) {
			throw new NotFoundException('Purchase order not found');
		}

		return po;
	}

	async updatePurchaseOrder(poId: string, dto: UpdatePoDto) {
		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			select: { id: true, status: true, supplierDiscountPercentage: true },
		});

		if (!po) {
			throw new NotFoundException('Purchase order not found');
		}

		if (po.status === 'ACKNOWLEDGED' || po.status === 'CANCELLED') {
			throw new ConflictException(
				'Cannot edit a purchase order that is acknowledged or cancelled'
			);
		}

		const { lineItems, ...poData } = dto;

		const updateData: Record<string, unknown> = {};

		if (poData.poDate) updateData.poDate = new Date(poData.poDate);
		if (poData.deliveryRequiredBy)
			updateData.deliveryRequiredBy = new Date(poData.deliveryRequiredBy);
		if (poData.isoDocumentRef !== undefined)
			updateData.isoDocumentRef = poData.isoDocumentRef;
		if (poData.currency !== undefined) updateData.currency = poData.currency;
		if (poData.rateToOmanRial !== undefined)
			updateData.rateToOmanRial = poData.rateToOmanRial;
		if (poData.toSupplier !== undefined)
			updateData.toSupplier = poData.toSupplier;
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

		return this.prisma.$transaction(async (tx) => {
			if (lineItems?.length) {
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
						const existing = await tx.pOLineItem.findUniqueOrThrow({
							where: { id: line.id },
						});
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

			updateData.subtotal = subtotal;
			updateData.vatAmount = vatAmount;
			updateData.totalAmount = subtotal.add(vatAmount);

			return tx.purchaseOrder.update({
				where: { id: poId },
				data: updateData,
				include: {
					polines: { orderBy: { srNo: 'asc' } },
					poCreatedBy: { select: { id: true, name: true } },
					poApprovedBy: { select: { id: true, name: true } },
				},
			});
		});
	}

	async submitForSignOff(poId: string) {
		return this.transitionStatus(poId, 'DRAFT', 'PENDING_PH');
	}

	async resubmitToPh(poId: string) {
		return this.transitionStatus(poId, 'RETURNED_BY_PH', 'PENDING_PH');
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

		return this.prisma.purchaseOrder.update({
			where: { id: poId },
			data: {
				status: 'APPROVED',
				poApprovedBy: { connect: { id: userId } },
				approvedAt: new Date(),
			},
			...this.poInclude,
		});
	}

	async returnPo(poId: string, reason: string) {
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

		return this.prisma.purchaseOrder.update({
			where: { id: poId },
			data: { status: 'RETURNED_BY_PH', returnReason: reason },
			...this.poInclude,
		});
	}

	async sendToSupplier(poId: string) {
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

		return this.prisma.purchaseOrder.update({
			where: { id: poId },
			data: { status: 'SENT', sentAt: new Date() },
			...this.poInclude,
		});
	}

	async cancelPo(poId: string) {
		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: poId },
			select: { status: true, requisitionId: true },
		});

		if (!po) throw new NotFoundException('Purchase order not found');
		if (po.status === 'ACKNOWLEDGED') {
			throw new ConflictException(
				'Cannot cancel an acknowledged purchase order'
			);
		}

		await this.prisma.purchaseOrder.delete({ where: { id: poId } });

		return { id: poId, requisitionId: po.requisitionId };
	}

	private get poInclude() {
		return {
			include: {
				polines: {
					orderBy: { srNo: 'asc' as const },
					include: {
						requisitionLine: { select: { uom: true } },
					},
				},
				poCreatedBy: { select: { id: true, name: true } },
				poApprovedBy: { select: { id: true, name: true } },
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
