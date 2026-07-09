import {
	BadRequestException,
	Injectable,
	Logger,
	NotFoundException,
} from '@nestjs/common';
import { type Prisma, RfqSupplierStatus, SupplierStatus } from '@repo/db';
import { RequisitionStatusEnum } from '@repo/enums';
import { rfqInvitationSubject, rfqInvitationTemplate } from '@repo/mail';
import { formatDate } from '@repo/utils';
import { OutlookService } from 'src/outlook/outlook.service';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CreateRfqDto } from '../dto/create-rfq.dto';
import type { LogQuoteDto } from '../dto/log-quote.dto';
import type { SendRfqDto } from '../dto/send-rfq.dto';
import type { UpdateRfqDueDateDto } from '../dto/update-rfq-due-date.dto';

type SupplierToEmail = {
	rfqSupplierId: string;
	supplierId: string;
	lineItemIds: string[];
};

@Injectable()
export class RfqWriteService {
	private readonly logger = new Logger(RfqWriteService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly outlook: OutlookService
	) {}

	private async generateRfqNumber(
		tx: Prisma.TransactionClient,
		orgCode: string
	): Promise<string> {
		const now = new Date();
		const yy = String(now.getFullYear()).slice(-2);
		const mm = String(now.getMonth() + 1).padStart(2, '0');

		const prefix = `RFQ-${orgCode}-${yy}-${mm}`;

		const countThisMonth = await tx.rfq.count({
			where: { rfqNumber: { startsWith: prefix } },
		});

		const seq = String(countThisMonth + 1).padStart(5, '0');
		return `${prefix}-${seq}`;
	}

	/**
	 * Create an RFQ for a requisition that has reached SOURCING status.
	 * One RFQ per requisition — if one already exists, returns it unchanged.
	 */
	async createRfq(dto: CreateRfqDto, userId: string) {
		const requisition = await this.prisma.requisition.findFirst({
			where: { id: dto.requisitionId },
			include: {
				organisation: { select: { id: true, code: true } },
				lines: {
					where: { status: { not: 'CANCELLED' }, poline: null },
					select: { id: true, categoryId: true },
					orderBy: { createdAt: 'asc' },
				},
			},
		});

		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		if (requisition.status !== RequisitionStatusEnum.SOURCING) {
			throw new BadRequestException(
				'RFQ can only be created for requisitions in SOURCING status'
			);
		}

		if (requisition.lines.length === 0) {
			throw new BadRequestException(
				'No line items on this requisition require sourcing'
			);
		}

		const orgCode = requisition.organisation?.code ?? 'GEN';

		return this.prisma.$transaction(async (tx) => {
			// Idempotent check inside transaction to prevent duplicate creation under concurrency
			const existing = await tx.rfq.findUnique({
				where: { requisitionId: dto.requisitionId },
				include: { lineItems: { select: { id: true } } },
			});
			if (existing) {
				return existing;
			}

			const rfqNumber = await this.generateRfqNumber(tx, orgCode);

			const rfq = await tx.rfq.create({
				data: {
					requisitionId: dto.requisitionId,
					requisitionNumber: requisition.requisitionNumber,
					rfqNumber,
					rfqIssuedDate: new Date(),
					rfqDueDate: new Date(dto.rfqDueDate),
					contactPersonId: userId,
					lineItems: {
						create: requisition.lines.map((line) => ({
							itemId: line.id,
						})),
					},
				},
				include: {
					lineItems: { select: { id: true } },
				},
			});

			// Auto-create DRAFT RfqSupplier records for all eligible suppliers
			const categoryIds = [
				...new Set(
					requisition.lines
						.map((l: any) => l.categoryId)
						.filter((id: string | null): id is string => Boolean(id))
				),
			];

			// Only auto-populate if at least one category is known — avoids adding
			// every active supplier when items have no category assigned.
			const eligibleSuppliers =
				categoryIds.length > 0
					? await tx.supplier.findMany({
							where: {
								status: SupplierStatus.ACTIVE,
								categories: { some: { categoryId: { in: categoryIds } } },
							},
							select: { id: true },
						})
					: [];

			if (eligibleSuppliers.length > 0) {
				await tx.rfqSupplier.createMany({
					data: eligibleSuppliers.map((s) => ({
						rfqId: rfq.id,
						supplierId: s.id,
						selectionStatus: RfqSupplierStatus.DRAFT,
					})),
					skipDuplicates: true,
				});
			}

			return rfq;
		});
	}

	/**
	 * Update the due date on an RFQ.
	 */
	async updateDueDate(id: string, dto: UpdateRfqDueDateDto) {
		const rfq = await this.prisma.rfq.findFirst({ where: { id } });

		if (!rfq) {
			throw new NotFoundException('RFQ not found');
		}

		return this.prisma.rfq.update({
			where: { id },
			data: { rfqDueDate: new Date(dto.rfqDueDate) },
		});
	}

	/**
	 * Send the RFQ to suppliers per line item assignment.
	 * Each assignment is a (lineItemId, supplierId) pair — a supplier only
	 * receives the lines they were explicitly assigned to.
	 */
	async sendToSuppliers(id: string, dto: SendRfqDto) {
		const rfq = await this.prisma.rfq.findFirst({
			where: { id },
			include: { lineItems: { select: { id: true } } },
		});

		if (!rfq) {
			throw new NotFoundException('RFQ not found');
		}

		// Collect unique supplier IDs from assignments
		const uniqueSupplierIds = [
			...new Set(dto.assignments.map((a) => a.supplierId)),
		];

		// Verify all supplier IDs are valid and active
		const suppliers = await this.prisma.supplier.findMany({
			where: { id: { in: uniqueSupplierIds }, status: SupplierStatus.ACTIVE },
			select: { id: true },
		});

		if (suppliers.length !== uniqueSupplierIds.length) {
			throw new BadRequestException(
				'One or more supplier IDs are invalid or inactive'
			);
		}

		// Verify all lineItem IDs belong to this RFQ
		const validLineIds = new Set(rfq.lineItems.map((l) => l.id));
		const invalidLine = dto.assignments.find(
			(a) => !validLineIds.has(a.lineItemId)
		);
		if (invalidLine) {
			throw new BadRequestException(
				`lineItemId ${invalidLine.lineItemId} does not belong to this RFQ`
			);
		}

		// Group assignments by supplierId
		const assignmentsBySupplier = new Map<string, string[]>();
		for (const { supplierId, lineItemId } of dto.assignments) {
			if (!assignmentsBySupplier.has(supplierId)) {
				assignmentsBySupplier.set(supplierId, []);
			}
			assignmentsBySupplier.get(supplierId)!.push(lineItemId);
		}

		const suppliersToEmail = await this.prisma.$transaction(async (tx) => {
			const toEmail: SupplierToEmail[] = [];

			for (const [supplierId, lineItemIds] of assignmentsBySupplier) {
				const existing = await tx.rfqSupplier.findFirst({
					where: { rfqId: id, supplierId },
				});

				if (existing) {
					// Only flip DRAFT → INVITED; skip suppliers already sent/responded/declined
					if (existing.selectionStatus === RfqSupplierStatus.DRAFT) {
						await tx.rfqSupplier.update({
							where: { id: existing.id },
							data: {
								selectionStatus: RfqSupplierStatus.INVITED,
								sendAt: new Date(),
							},
						});
						toEmail.push({
							rfqSupplierId: existing.id,
							supplierId,
							lineItemIds,
						});
					}
					for (const lineItemId of lineItemIds) {
						await tx.rfqSupplierItem.upsert({
							where: {
								rfqSupplierId_rfqLineId: {
									rfqSupplierId: existing.id,
									rfqLineId: lineItemId,
								},
							},
							create: {
								rfqSupplierId: existing.id,
								rfqLineId: lineItemId,
								unitPrice: 0,
							},
							update: {},
						});
					}
				} else {
					// Supplier not in DRAFT — create as INVITED directly (fallback)
					const created = await tx.rfqSupplier.create({
						data: {
							rfqId: id,
							supplierId,
							selectionStatus: RfqSupplierStatus.INVITED,
							sendAt: new Date(),
							rfqSupplierItems: {
								create: lineItemIds.map((lineItemId) => ({
									rfqLineId: lineItemId,
									unitPrice: 0,
								})),
							},
						},
					});
					toEmail.push({
						rfqSupplierId: created.id,
						supplierId,
						lineItemIds,
					});
				}
			}

			return toEmail;
		});

		await this.sendRfqInvitations(rfq, suppliersToEmail);
	}

	private async sendRfqInvitations(
		rfq: { rfqNumber: string; rfqDueDate: Date | null },
		suppliersToEmail: SupplierToEmail[]
	): Promise<void> {
		if (suppliersToEmail.length === 0) {
			return;
		}

		const suppliers = await this.prisma.supplier.findMany({
			where: { id: { in: suppliersToEmail.map((s) => s.supplierId) } },
			select: { id: true, name: true, email: true },
		});
		const supplierById = new Map(suppliers.map((s) => [s.id, s]));

		const allLineIds = [
			...new Set(suppliersToEmail.flatMap((s) => s.lineItemIds)),
		];
		const lines = await this.prisma.rfqLineItem.findMany({
			where: { id: { in: allLineIds } },
			select: {
				id: true,
				item: { select: { itemName: true, quantity: true, uom: true } },
			},
		});
		const lineById = new Map(lines.map((l) => [l.id, l]));

		for (const entry of suppliersToEmail) {
			const supplier = supplierById.get(entry.supplierId);
			if (!supplier?.email) {
				this.logger.warn(
					`Skipping RFQ ${rfq.rfqNumber} email — supplier ${entry.supplierId} has no email`
				);
				continue;
			}

			const entryLines = entry.lineItemIds
				.map((lineId) => lineById.get(lineId))
				.filter((line): line is NonNullable<typeof line> => Boolean(line));

			const subject = rfqInvitationSubject(rfq.rfqNumber);
			const html = rfqInvitationTemplate({
				supplierName: supplier.name,
				rfqNumber: rfq.rfqNumber,
				dueDate: formatDate(rfq.rfqDueDate),
				lines: entryLines.map((line) => ({
					itemName: line.item.itemName,
					quantity: line.item.quantity.toString(),
					uom: line.item.uom,
				})),
			});

			try {
				const { outlookMessageId, outlookConversationId } =
					await this.outlook.sendEmailAndCaptureIds({
						to: supplier.email,
						subject,
						body: html,
						bodyType: 'html',
					});

				await this.prisma.rfqSupplier.update({
					where: { id: entry.rfqSupplierId },
					data: {
						emailMessageId: outlookMessageId,
						emailConversationId: outlookConversationId,
						emailSentAt: new Date(),
					},
				});
			} catch (error: unknown) {
				const message = error instanceof Error ? error.message : String(error);
				this.logger.error(
					`Failed to email RFQ ${rfq.rfqNumber} to ${supplier.email}: ${message}`
				);
			}
		}
	}

	/**
	 * Manually add multiple suppliers to the RFQ as DRAFT in one call.
	 */
	async addDraftSuppliers(rfqId: string, supplierIds: string[]) {
		const rfq = await this.prisma.rfq.findUnique({
			where: { id: rfqId },
			include: { lineItems: { select: { id: true } } },
		});
		if (!rfq) throw new NotFoundException('RFQ not found');

		const activeSuppliers = await this.prisma.supplier.findMany({
			where: { id: { in: supplierIds }, status: SupplierStatus.ACTIVE },
			select: { id: true },
		});

		if (activeSuppliers.length !== supplierIds.length) {
			throw new BadRequestException(
				'One or more suppliers not found or inactive'
			);
		}

		// createMany with skipDuplicates handles already-added suppliers gracefully
		await this.prisma.rfqSupplier.createMany({
			data: supplierIds.map((supplierId) => ({
				rfqId,
				supplierId,
				selectionStatus: RfqSupplierStatus.DRAFT,
			})),
			skipDuplicates: true,
		});
	}

	/**
	 * Log a quote from a supplier. Sets selectionStatus → RESPONDED and
	 * saves unit prices for each quoted line item.
	 */
	async logQuote(rfqId: string, rfqSupplierId: string, dto: LogQuoteDto) {
		const rfqSupplier = await this.prisma.rfqSupplier.findFirst({
			where: { id: rfqSupplierId, rfqId },
			include: { rfq: { select: { requisitionId: true } } },
		});

		if (!rfqSupplier) {
			throw new NotFoundException('Supplier not found on this RFQ');
		}

		if (rfqSupplier.selectionStatus !== RfqSupplierStatus.INVITED) {
			throw new BadRequestException(
				'Quote can only be logged for suppliers who have been sent the RFQ'
			);
		}

		// Verify all submitted rfqLineIds belong to this RFQ
		const validLineIds = await this.prisma.rfqLineItem.findMany({
			where: { rfqId },
			select: { id: true },
		});
		const validLineIdSet = new Set(validLineIds.map((l) => l.id));
		const invalidLine = dto.lines.find((l) => !validLineIdSet.has(l.rfqLineId));
		if (invalidLine) {
			throw new BadRequestException(
				`rfqLineId ${invalidLine.rfqLineId} does not belong to this RFQ`
			);
		}

		return this.prisma.$transaction(async (tx) => {
			// Upsert unit prices per line
			await Promise.all(
				dto.lines.map((line) =>
					tx.rfqSupplierItem.upsert({
						where: {
							rfqSupplierId_rfqLineId: {
								rfqSupplierId,
								rfqLineId: line.rfqLineId,
							},
						},
						create: {
							rfqSupplierId,
							rfqLineId: line.rfqLineId,
							unitPrice: line.unitPrice,
							taxPct: line.taxPct,
							leadTimeDays: line.leadTimeDays,
							paymentTerms: line.paymentTerms,
						},
						update: {
							unitPrice: line.unitPrice,
							taxPct: line.taxPct,
							leadTimeDays: line.leadTimeDays,
							paymentTerms: line.paymentTerms,
						},
					})
				)
			);

			// Compute quoted total from all lines (unitPrice × quantity)
			const allItems = await tx.rfqSupplierItem.findMany({
				where: { rfqSupplierId },
				select: {
					unitPrice: true,
					rfqLine: {
						select: {
							item: { select: { quantity: true } },
						},
					},
				},
			});

			const quotedTotal = allItems.reduce(
				(sum, item) =>
					sum +
					Number(item.unitPrice) * Number(item.rfqLine?.item?.quantity ?? 1),
				0
			);

			const updated = await tx.rfqSupplier.update({
				where: { id: rfqSupplierId },
				data: {
					selectionStatus: RfqSupplierStatus.RESPONDED,
					currency: dto.currency,
					quoteValidUntil: new Date(dto.quoteValidUntil),
					discountPct: dto.discountPct,
					qualifications: dto.qualifications ?? [],
					remarks: dto.remarks,
					quotedTotal,
					respondedAt: new Date(),
				},
				include: {
					supplier: { select: { id: true, name: true, email: true } },
					rfqSupplierItems: true,
				},
			});

			// Flip SOURCING → COMPARISON on first quote logged
			const requisitionId = rfqSupplier.rfq.requisitionId;
			const requisition = await tx.requisition.findUnique({
				where: { id: requisitionId },
				select: { status: true },
			});
			if (requisition?.status === RequisitionStatusEnum.SOURCING) {
				await tx.requisition.update({
					where: { id: requisitionId },
					data: { status: RequisitionStatusEnum.COMPARISON },
				});
			}

			return updated;
		});
	}
}
