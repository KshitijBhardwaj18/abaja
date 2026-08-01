import {
	BadRequestException,
	Injectable,
	Logger,
	NotFoundException,
} from '@nestjs/common';
import {
	AuditLogCategory,
	type Prisma,
	RfqSupplierStatus,
	SupplierStatus,
} from '@repo/db';
import { RequisitionStatusEnum, RfqAuditActivity } from '@repo/enums';
import { rfqInvitationSubject, rfqInvitationTemplate } from '@repo/mail';
import type { AuditFieldChange } from '@repo/types';
import { formatDate } from '@repo/utils';
import { AuditEmitter } from 'src/audit-logs/audit-emitter.service';
import { OutlookService } from 'src/outlook/outlook.service';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CreateRfqDto } from '../dto/create-rfq.dto';
import type { LogQuoteDto } from '../dto/log-quote.dto';
import type { SendRemindersDto } from '../dto/send-reminders.dto';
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
		private readonly outlook: OutlookService,
		private readonly auditEmitter: AuditEmitter
	) {}

	private emitAudit(params: {
		requestId: string;
		actorId: string;
		activity: RfqAuditActivity;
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
					where: {
						status: { not: 'CANCELLED' },
						// A cancelled PO's line item stays as history - it must not
						// block this line from being eligible for a new RFQ.
						polines: {
							none: { purchaseOrder: { status: { not: 'CANCELLED' } } },
						},
					},
					select: { id: true, categoryId: true, itemName: true },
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
		let wasCreated = false;

		const rfq = await this.prisma.$transaction(async (tx) => {
			// Idempotent check inside transaction to prevent duplicate creation under concurrency
			const existing = await tx.rfq.findUnique({
				where: { requisitionId: dto.requisitionId },
				include: { lineItems: { select: { id: true } } },
			});
			if (existing) {
				return existing;
			}
			wasCreated = true;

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

		if (wasCreated) {
			const lineItemNames = requisition.lines.map((line) => line.itemName);
			this.emitAudit({
				requestId: dto.requisitionId,
				actorId: userId,
				activity: RfqAuditActivity.RFQ_CREATED,
				changes: [
					{ field: 'rfqNumber', from: null, to: rfq.rfqNumber },
					{ field: 'lines', from: null, to: lineItemNames.join(', ') },
				],
				description: `RFQ ${rfq.rfqNumber} created for ${lineItemNames.join(', ')}`,
			});
		}

		return rfq;
	}

	/**
	 * Update the due date on an RFQ.
	 */
	async updateDueDate(id: string, dto: UpdateRfqDueDateDto, userId: string) {
		const rfq = await this.prisma.rfq.findFirst({ where: { id } });

		if (!rfq) {
			throw new NotFoundException('RFQ not found');
		}

		const updated = await this.prisma.rfq.update({
			where: { id },
			data: { rfqDueDate: new Date(dto.rfqDueDate) },
		});

		this.emitAudit({
			requestId: rfq.requisitionId,
			actorId: userId,
			activity: RfqAuditActivity.RFQ_DUE_DATE_UPDATED,
			changes: [
				{
					field: 'rfqDueDate',
					from: rfq.rfqDueDate
						? rfq.rfqDueDate.toISOString().split('T')[0]
						: null,
					to: dto.rfqDueDate,
				},
			],
			description: `RFQ ${rfq.rfqNumber} due date updated`,
		});

		return updated;
	}

	/**
	 * Send the RFQ to suppliers per line item assignment.
	 * Each assignment is a (lineItemId, supplierId) pair — a supplier only
	 * receives the lines they were explicitly assigned to.
	 */
	async sendToSuppliers(id: string, dto: SendRfqDto, userId: string) {
		const rfq = await this.prisma.rfq.findFirst({
			where: { id },
			include: { lineItems: { select: { id: true } } },
		});
		// rfq includes rfqNumber/requisitionId/rfqDueDate by default (no select clause above)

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

		if (suppliersToEmail.length > 0) {
			await this.prisma.requisition.updateMany({
				where: {
					id: rfq.requisitionId,
					status: RequisitionStatusEnum.SOURCING,
				},
				data: { status: RequisitionStatusEnum.COMPARISON },
			});

			// Never record supplier names/emails in the audit trail - not even
			// for Purchase Head/handler viewers - only the count.
			this.emitAudit({
				requestId: rfq.requisitionId,
				actorId: userId,
				activity: RfqAuditActivity.RFQ_SENT_TO_SUPPLIERS,
				description: `RFQ ${rfq.rfqNumber} sent to ${suppliersToEmail.length} supplier(s)`,
			});
		}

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
	async addDraftSuppliers(
		rfqId: string,
		supplierIds: string[],
		userId: string
	) {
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

		// Never record supplier names/emails in the audit trail - only the count.
		this.emitAudit({
			requestId: rfq.requisitionId,
			actorId: userId,
			activity: RfqAuditActivity.RFQ_SUPPLIER_ADDED,
			description: `${activeSuppliers.length} supplier(s) added to RFQ ${rfq.rfqNumber}`,
		});
	}

	/**
	 * Remove a supplier from the RFQ. Only allowed while still DRAFT (never
	 * sent, no quotes) - deleting the row at that point is safe since there's
	 * no rfqSupplierItems/quote data to lose, and it makes them immediately
	 * re-addable via addDraftSuppliers (skipDuplicates relies on the row not
	 * existing).
	 */
	async removeDraftSupplier(rfqSupplierId: string, userId: string) {
		const rfqSupplier = await this.prisma.rfqSupplier.findUnique({
			where: { id: rfqSupplierId },
			include: {
				rfq: { select: { requisitionId: true, rfqNumber: true } },
			},
		});

		if (!rfqSupplier) {
			throw new NotFoundException('Supplier not found on this RFQ');
		}

		if (rfqSupplier.selectionStatus !== RfqSupplierStatus.DRAFT) {
			throw new BadRequestException(
				'Only suppliers with DRAFT status can be removed'
			);
		}

		await this.prisma.rfqSupplier.delete({
			where: { id: rfqSupplierId },
		});

		this.emitAudit({
			requestId: rfqSupplier.rfq.requisitionId,
			actorId: userId,
			activity: RfqAuditActivity.RFQ_SUPPLIER_REMOVED,
			description: `A supplier was removed from RFQ ${rfqSupplier.rfq.rfqNumber}`,
		});
	}

	/**
	 * Log a quote from a supplier. Sets selectionStatus → RESPONDED and
	 * saves unit prices for each quoted line item.
	 */
	async logQuote(
		rfqId: string,
		rfqSupplierId: string,
		dto: LogQuoteDto,
		userId: string
	) {
		const rfqSupplier = await this.prisma.rfqSupplier.findFirst({
			where: { id: rfqSupplierId, rfqId },
			include: {
				rfq: { select: { requisitionId: true, rfqNumber: true } },
				supplier: { select: { name: true } },
			},
		});

		if (!rfqSupplier) {
			throw new NotFoundException('Supplier not found on this RFQ');
		}

		// RESPONDED is allowed alongside INVITED: a supplier can be globally
		// RESPONDED from a different item on this shared RFQ while still
		// having a fresh, unquoted item that was just sent to them - that's
		// not "already answered", it's new work awaiting a quote.
		// QUOTE_DRAFTED is the AI-extracted draft; Edit → Save here promotes
		// it to RESPONDED.
		if (
			rfqSupplier.selectionStatus !== RfqSupplierStatus.INVITED &&
			rfqSupplier.selectionStatus !== RfqSupplierStatus.RESPONDED &&
			rfqSupplier.selectionStatus !== RfqSupplierStatus.QUOTE_DRAFTED
		) {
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

		// A line whose PO has already been sent is locked - the quote that
		// produced the award shouldn't change under an already-sent PO. A
		// cancelled PO doesn't count; that line is back up for grabs.
		const lockedLine = await this.prisma.pOLineItem.findFirst({
			where: {
				rfqLineId: { in: dto.lines.map((l) => l.rfqLineId) },
				purchaseOrder: { status: { in: ['SENT', 'ACKNOWLEDGED'] } },
			},
			select: { id: true },
		});
		if (lockedLine) {
			throw new BadRequestException(
				'A purchase order has already been sent for one of these items - the quote can no longer be edited'
			);
		}

		// Snapshot each line's prior state before upserting, so we can tell a
		// first-time quote apart from an edit and, for edits, report what changed.
		const priorItems = await this.prisma.rfqSupplierItem.findMany({
			where: {
				rfqSupplierId,
				rfqLineId: { in: dto.lines.map((l) => l.rfqLineId) },
			},
			select: { rfqLineId: true, unitPrice: true },
		});
		const priorByLineId = new Map(
			priorItems.map((i) => [i.rfqLineId, i.unitPrice])
		);

		const lineNames = await this.prisma.rfqLineItem.findMany({
			where: { id: { in: dto.lines.map((l) => l.rfqLineId) } },
			select: { id: true, item: { select: { itemName: true } } },
		});
		const lineNameById = new Map(lineNames.map((l) => [l.id, l.item.itemName]));

		const quoteChanges: AuditFieldChange[] = [];
		let hasNewQuote = false;
		let hasUpdatedQuote = false;

		return this.prisma
			.$transaction(async (tx) => {
				// Upsert unit prices per line, then replace this supplier's amounts
				// against each already-existing (item-level) added cost - the label
				// itself is created/renamed separately via the added-cost endpoints,
				// not here. Delete-and-recreate the amounts, same approach as PO
				// additional charges (po.service.ts), since it's a small list.
				await Promise.all(
					dto.lines.map(async (line) => {
						const priorPrice = priorByLineId.get(line.rfqLineId);
						const itemName = lineNameById.get(line.rfqLineId) ?? line.rfqLineId;

						if (priorPrice === undefined) {
							hasNewQuote = true;
							quoteChanges.push({
								field: `line.${line.rfqLineId}.unitPrice`,
								from: null,
								to: `${itemName}: ${line.unitPrice}`,
							});
						} else if (Number(priorPrice) !== line.unitPrice) {
							hasUpdatedQuote = true;
							quoteChanges.push({
								field: `line.${line.rfqLineId}.unitPrice`,
								from: `${itemName}: ${Number(priorPrice)}`,
								to: `${itemName}: ${line.unitPrice}`,
							});
						}

						const supplierItem = await tx.rfqSupplierItem.upsert({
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
						});

						await tx.rfqSupplierItemAddedCostAmount.deleteMany({
							where: { rfqSupplierItemId: supplierItem.id },
						});
						if (line.addedCostAmounts?.length) {
							await tx.rfqSupplierItemAddedCostAmount.createMany({
								data: line.addedCostAmounts.map((c) => ({
									rfqSupplierItemId: supplierItem.id,
									addedCostId: c.addedCostId,
									amount: c.amount,
								})),
							});
						}
					})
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
						rateToOmanRial: dto.rateToOmanRial,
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

				return updated;
			})
			.then((updated) => {
				// Never record the supplier's name/email in the audit trail.
				if (hasNewQuote) {
					this.emitAudit({
						requestId: rfqSupplier.rfq.requisitionId,
						actorId: userId,
						activity: RfqAuditActivity.QUOTE_SUBMITTED,
						changes: quoteChanges,
						description: `Quote submitted on RFQ ${rfqSupplier.rfq.rfqNumber}`,
					});
				}
				if (hasUpdatedQuote) {
					this.emitAudit({
						requestId: rfqSupplier.rfq.requisitionId,
						actorId: userId,
						activity: RfqAuditActivity.QUOTE_UPDATED,
						changes: quoteChanges,
						description: `Quote updated on RFQ ${rfqSupplier.rfq.rfqNumber}`,
					});
				}
				return updated;
			});
	}

	/**
	 * Stamp `lastReminderSentAt` for the given RfqSuppliers on this RFQ.
	 * This does NOT send a real email yet - reminders go out for real once
	 * they're wired through the Inbox/outbound-email pipeline. For now this
	 * just records that a reminder was actioned.
	 */
	async sendReminders(rfqId: string, dto: SendRemindersDto, userId: string) {
		const rfq = await this.prisma.rfq.findUnique({
			where: { id: rfqId },
			select: { requisitionId: true, rfqNumber: true },
		});
		if (!rfq) throw new NotFoundException('RFQ not found');

		const { count } = await this.prisma.rfqSupplier.updateMany({
			where: { id: { in: dto.rfqSupplierIds }, rfqId },
			data: { lastReminderSentAt: new Date() },
		});

		if (count > 0) {
			this.emitAudit({
				requestId: rfq.requisitionId,
				actorId: userId,
				activity: RfqAuditActivity.RFQ_REMINDER_SENT,
				description: `Reminder sent to ${count} supplier(s) on RFQ ${rfq.rfqNumber}`,
			});
		}

		return { remindersSent: count };
	}

	// ─── Item-level added costs (Freight, Packing, etc.) ──────────────
	// The label is shared across every supplier comparing on this line -
	// created once here, independent of any single supplier's quote-edit
	// session. Each supplier then fills in their own amount via logQuote.

	async addLineItemAddedCost(rfqLineId: string, label: string, userId: string) {
		const lineItem = await this.prisma.rfqLineItem.findUnique({
			where: { id: rfqLineId },
			include: {
				rfq: { select: { requisitionId: true, rfqNumber: true } },
				item: { select: { itemName: true } },
			},
		});
		if (!lineItem) throw new NotFoundException('RFQ line item not found');

		const last = await this.prisma.rfqLineItemAddedCost.findFirst({
			where: { rfqLineId },
			orderBy: { srNo: 'desc' },
		});

		const created = await this.prisma.rfqLineItemAddedCost.create({
			data: {
				rfqLineId,
				srNo: (last?.srNo ?? 0) + 1,
				label,
			},
		});

		this.emitAudit({
			requestId: lineItem.rfq.requisitionId,
			actorId: userId,
			activity: RfqAuditActivity.ADDED_COST_CREATED,
			changes: [{ field: 'label', from: null, to: label }],
			description: `Added cost "${label}" created for ${lineItem.item.itemName} on RFQ ${lineItem.rfq.rfqNumber}`,
		});

		return created;
	}

	async renameLineItemAddedCost(
		addedCostId: string,
		label: string,
		userId: string
	) {
		const addedCost = await this.prisma.rfqLineItemAddedCost.findUnique({
			where: { id: addedCostId },
			include: {
				rfqLine: {
					select: {
						rfq: { select: { requisitionId: true, rfqNumber: true } },
						item: { select: { itemName: true } },
					},
				},
			},
		});
		if (!addedCost) throw new NotFoundException('Added cost not found');

		const updated = await this.prisma.rfqLineItemAddedCost.update({
			where: { id: addedCostId },
			data: { label },
		});

		this.emitAudit({
			requestId: addedCost.rfqLine.rfq.requisitionId,
			actorId: userId,
			activity: RfqAuditActivity.ADDED_COST_RENAMED,
			changes: [{ field: 'label', from: addedCost.label, to: label }],
			description: `Added cost renamed from "${addedCost.label}" to "${label}" on RFQ ${addedCost.rfqLine.rfq.rfqNumber}`,
		});

		return updated;
	}

	async deleteLineItemAddedCost(addedCostId: string, userId: string) {
		const addedCost = await this.prisma.rfqLineItemAddedCost.findUnique({
			where: { id: addedCostId },
			include: {
				rfqLine: {
					select: {
						rfq: { select: { requisitionId: true, rfqNumber: true } },
						item: { select: { itemName: true } },
					},
				},
			},
		});
		if (!addedCost) throw new NotFoundException('Added cost not found');

		await this.prisma.rfqLineItemAddedCost.delete({
			where: { id: addedCostId },
		});

		this.emitAudit({
			requestId: addedCost.rfqLine.rfq.requisitionId,
			actorId: userId,
			activity: RfqAuditActivity.ADDED_COST_DELETED,
			changes: [{ field: 'label', from: addedCost.label, to: null }],
			description: `Added cost "${addedCost.label}" deleted from RFQ ${addedCost.rfqLine.rfq.rfqNumber}`,
		});
	}
}
