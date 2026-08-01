import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { PERMISSIONS, VAT_RATE_OPTIONS } from '@repo/constants';
import { InvoicePaymentStatus, Prisma } from '@repo/db';
import { getUserWithEffectivePermissions } from 'src/common/permissions/resolve-effective-permissions';
import { buildPoAccessWhere } from 'src/po/utils/po-access-where';
import { PrismaService } from 'src/prisma/prisma.service';
import type { BillingQueryDto } from '../dto/billing-query.dto';
import type { CreateSupplierInvoiceDto } from '../dto/create-supplier-invoice.dto';
import type { UpdateSupplierInvoiceDto } from '../dto/update-supplier-invoice.dto';
import { BillingAuditService } from './billing-audit.service';

const INVOICE_INCLUDE = {
	purchaseOrder: {
		select: {
			id: true,
			poNumber: true,
			toSupplier: true,
			requisition: {
				select: {
					procurementHandler: { select: { id: true, name: true } },
				},
			},
		},
	},
	createdBy: { select: { id: true, name: true } },
	handlerClosedBy: { select: { id: true, name: true } },
	accountsClosedBy: { select: { id: true, name: true } },
	payments: { orderBy: { createdAt: 'asc' as const } },
};

@Injectable()
export class BillingService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditService: BillingAuditService
	) {}

	// ── Queries ──

	async getAll(query: BillingQueryDto, actorId: string) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.SupplierInvoiceWhereInput = {};

		if (query.ids?.length) {
			where.id = { in: query.ids };
		}

		if (query.status?.length) {
			where.status = { in: query.status as InvoicePaymentStatus[] };
		}

		// A Procurement Handler only sees invoices for POs on requisitions
		// they're the default handler for (or personally assigned a line on) -
		// same rule already used to scope the goods-PO picker. Purchase Head
		// and every other designation are unrestricted.
		const accessWhere = await buildPoAccessWhere(this.prisma, actorId);
		const purchaseOrderConditions: Prisma.PurchaseOrderWhereInput[] = [
			accessWhere,
		];
		if (query.supplierId?.length) {
			purchaseOrderConditions.push({
				masterSupplierId: { in: query.supplierId },
			});
		}
		where.purchaseOrder = { AND: purchaseOrderConditions };

		if (query.purchaseOrderId) {
			where.purchaseOrderId = query.purchaseOrderId;
		}

		if (query.dateFrom || query.dateTo) {
			where.invoiceDate = {
				...(query.dateFrom && { gte: new Date(query.dateFrom) }),
				...(query.dateTo && { lte: new Date(query.dateTo) }),
			};
		}

		if (query.search) {
			where.OR = [
				{ invoiceNumber: { contains: query.search, mode: 'insensitive' } },
				{
					purchaseOrder: {
						poNumber: { contains: query.search, mode: 'insensitive' },
					},
				},
				{
					purchaseOrder: {
						toSupplier: { contains: query.search, mode: 'insensitive' },
					},
				},
			];
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.supplierInvoice.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { createdAt: 'desc' },
				include: INVOICE_INCLUDE,
			}),
			this.prisma.supplierInvoice.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async getById(id: string, actorId: string) {
		const invoice = await this.prisma.supplierInvoice.findUnique({
			where: { id },
			include: INVOICE_INCLUDE,
		});

		if (!invoice) {
			throw new NotFoundException(`Supplier invoice with id '${id}' not found`);
		}

		await this.assertAccessible(invoice.purchaseOrderId, actorId);

		return invoice;
	}

	// ── Create ──

	async create(dto: CreateSupplierInvoiceDto, actorId: string) {
		const amounts = this.computeAmounts(dto);

		const invoice = await this.prisma.supplierInvoice.create({
			data: {
				purchaseOrderId: dto.purchaseOrderId,
				invoiceNumber: dto.invoiceNumber,
				invoiceDate: dto.invoiceDate ? new Date(dto.invoiceDate) : null,
				dueDate: new Date(dto.dueDate),
				currency: dto.currency,
				amount: dto.amount ?? null,
				exchangeRate: dto.exchangeRate,
				vatRate: dto.vatRate,
				vatAmountRo: amounts.vatAmountRo,
				totalWithVatRo: amounts.totalWithVatRo,
				finalPayableRo: dto.finalPayableRo ?? amounts.totalWithVatRo,
				remark: dto.remark ?? null,
				status: this.computeStatus(
					dto.finalPayableRo ?? amounts.totalWithVatRo,
					dto.payments ?? [],
					new Date(dto.dueDate),
					dto.exchangeRate
				),
				createdById: actorId,
				payments: {
					create: (dto.payments ?? []).map((p) => ({
						currency: p.currency,
						amount: p.amount,
						dueDate: new Date(p.dueDate),
						paidDate: p.paidDate ? new Date(p.paidDate) : null,
						status: p.status,
					})),
				},
			},
			select: { id: true },
		});

		const snapshot = await this.auditService.findSnapshot(invoice.id);
		if (snapshot) {
			this.auditService.emitCreated({
				invoiceId: invoice.id,
				actorId,
				snapshot,
			});
		}

		return { message: 'Supplier invoice created successfully', id: invoice.id };
	}

	// ── Update ──

	async update(id: string, dto: UpdateSupplierInvoiceDto, actorId: string) {
		const before = await this.auditService.findSnapshot(id);
		if (!before) {
			throw new NotFoundException(`Supplier invoice with id '${id}' not found`);
		}
		await this.assertAccessible(before.purchaseOrderId, actorId);
		await this.assertNotClosedForActor(before, actorId);

		const merged: CreateSupplierInvoiceDto = {
			purchaseOrderId: dto.purchaseOrderId ?? before.purchaseOrderId,
			invoiceNumber: dto.invoiceNumber ?? before.invoiceNumber,
			invoiceDate:
				dto.invoiceDate ?? before.invoiceDate?.toISOString() ?? undefined,
			dueDate: dto.dueDate ?? before.dueDate.toISOString(),
			amount: dto.amount ?? (before.amount ? Number(before.amount) : undefined),
			currency: dto.currency ?? before.currency,
			exchangeRate: dto.exchangeRate ?? Number(before.exchangeRate),
			vatRate: dto.vatRate ?? before.vatRate,
			// Deliberately NOT falling back to before.finalPayableRo here: if the
			// caller omits it, the two write sites below already fall back to
			// amounts.totalWithVatRo (freshly recomputed from the merged
			// amount/exchangeRate/vatRate). Pre-filling it from the stale stored
			// value here would short-circuit that recompute and silently keep
			// the payable total pinned to figures from before this edit.
			finalPayableRo: dto.finalPayableRo,
			remark: dto.remark ?? before.remark ?? undefined,
			payments:
				dto.payments ??
				before.payments.map((p) => ({
					id: p.id,
					currency: p.currency,
					amount: Number(p.amount),
					dueDate: p.dueDate.toISOString(),
					paidDate: p.paidDate?.toISOString() ?? null,
					status: p.status,
				})),
		};

		const amounts = this.computeAmounts(merged);

		const data: Prisma.SupplierInvoiceUpdateInput = {
			purchaseOrder: { connect: { id: merged.purchaseOrderId } },
			invoiceNumber: merged.invoiceNumber,
			invoiceDate: merged.invoiceDate ? new Date(merged.invoiceDate) : null,
			dueDate: new Date(merged.dueDate),
			currency: merged.currency,
			amount: merged.amount ?? null,
			exchangeRate: merged.exchangeRate,
			vatRate: merged.vatRate,
			vatAmountRo: amounts.vatAmountRo,
			totalWithVatRo: amounts.totalWithVatRo,
			finalPayableRo: merged.finalPayableRo ?? amounts.totalWithVatRo,
			remark: merged.remark ?? null,
			status: this.computeStatus(
				merged.finalPayableRo ?? amounts.totalWithVatRo,
				merged.payments ?? [],
				new Date(merged.dueDate),
				merged.exchangeRate
			),
		};

		if (dto.payments !== undefined) {
			data.payments = {
				deleteMany: {},
				create: dto.payments.map((p) => ({
					currency: p.currency,
					amount: p.amount,
					dueDate: new Date(p.dueDate),
					paidDate: p.paidDate ? new Date(p.paidDate) : null,
					status: p.status,
				})),
			};
		}

		await this.prisma.supplierInvoice.update({ where: { id }, data });

		const after = await this.auditService.findSnapshot(id);
		if (after) {
			this.auditService.emitUpdated({ invoiceId: id, actorId, before, after });
		}

		return { message: 'Supplier invoice updated successfully' };
	}

	// ── Delete ──

	async delete(id: string, actorId: string) {
		const snapshot = await this.auditService.findSnapshot(id);
		if (!snapshot) {
			throw new NotFoundException(`Supplier invoice with id '${id}' not found`);
		}
		await this.assertAccessible(snapshot.purchaseOrderId, actorId);
		await this.assertNotClosedForActor(snapshot, actorId);

		this.auditService.emitDeleted({ invoiceId: id, actorId, snapshot });

		await this.prisma.supplierInvoice.delete({ where: { id } });
		return { message: 'Supplier invoice deleted successfully' };
	}

	// ── Close (handler side) ──

	async closeByHandler(id: string, actorId: string) {
		const invoice = await this.prisma.supplierInvoice.findUnique({
			where: { id },
			select: {
				id: true,
				purchaseOrderId: true,
				status: true,
				accountsClosedAt: true,
			},
		});
		if (!invoice) {
			throw new NotFoundException(`Supplier invoice with id '${id}' not found`);
		}
		await this.assertAccessible(invoice.purchaseOrderId, actorId);

		// updateMany with handlerClosedAt: null in the where clause makes the
		// check-and-set atomic at the DB level, so two concurrent close
		// requests can't both "win" and both emit a close audit event.
		const result = await this.prisma.supplierInvoice.updateMany({
			where: { id, handlerClosedAt: null },
			data: { handlerClosedAt: new Date(), handlerClosedById: actorId },
		});
		if (result.count === 0) {
			return { message: 'Supplier invoice is already closed' };
		}

		this.auditService.emitHandlerClosed({ invoiceId: id, actorId });

		return {
			message: this.buildCloseMessage(
				'Handler',
				invoice.status,
				!!invoice.accountsClosedAt
			),
		};
	}

	// ── Close (accounts side) ──

	async closeByAccounts(id: string, actorId: string) {
		const invoice = await this.prisma.supplierInvoice.findUnique({
			where: { id },
			select: {
				id: true,
				purchaseOrderId: true,
				status: true,
				handlerClosedAt: true,
			},
		});
		if (!invoice) {
			throw new NotFoundException(`Supplier invoice with id '${id}' not found`);
		}
		await this.assertAccessible(invoice.purchaseOrderId, actorId);

		const result = await this.prisma.supplierInvoice.updateMany({
			where: { id, accountsClosedAt: null },
			data: { accountsClosedAt: new Date(), accountsClosedById: actorId },
		});
		if (result.count === 0) {
			return { message: 'Supplier invoice is already closed' };
		}

		this.auditService.emitAccountsClosed({ invoiceId: id, actorId });

		return {
			message: this.buildCloseMessage(
				'Accounts',
				invoice.status,
				!!invoice.handlerClosedAt
			),
		};
	}

	// ── Reopen ──

	async reopen(id: string, actorId: string) {
		const invoice = await this.prisma.supplierInvoice.findUnique({
			where: { id },
			select: {
				id: true,
				purchaseOrderId: true,
				handlerClosedAt: true,
				accountsClosedAt: true,
			},
		});
		if (!invoice) {
			throw new NotFoundException(`Supplier invoice with id '${id}' not found`);
		}
		await this.assertAccessible(invoice.purchaseOrderId, actorId);

		if (!invoice.handlerClosedAt && !invoice.accountsClosedAt) {
			return { message: 'Supplier invoice is already open' };
		}

		// Closing is per-persona: reopening only clears the side(s) the actor
		// actually represents. Someone with plain BILLING_UPDATE but neither
		// close permission must not be able to undo another persona's sign-off
		// just because this endpoint is otherwise open to them - only
		// PERMISSIONS.ALL (which getActorPersona treats as both personas)
		// reopens both sides at once.
		const { isHandlerPersona, isAccountsPersona } =
			await this.getActorPersona(actorId);
		const reopenHandler = invoice.handlerClosedAt && isHandlerPersona;
		const reopenAccounts = invoice.accountsClosedAt && isAccountsPersona;

		if (!reopenHandler && !reopenAccounts) {
			throw new ForbiddenException(
				'You do not have permission to reopen this invoice.'
			);
		}

		await this.prisma.supplierInvoice.update({
			where: { id },
			data: {
				...(reopenHandler && {
					handlerClosedAt: null,
					handlerClosedById: null,
				}),
				...(reopenAccounts && {
					accountsClosedAt: null,
					accountsClosedById: null,
				}),
			},
		});

		this.auditService.emitReopened({ invoiceId: id, actorId });

		return { message: 'Supplier invoice reopened - it can be edited again' };
	}

	private async getActorPersona(
		actorId: string
	): Promise<{ isHandlerPersona: boolean; isAccountsPersona: boolean }> {
		const { permissions } = await getUserWithEffectivePermissions(
			this.prisma,
			actorId
		);

		const hasAll = permissions.has(PERMISSIONS.ALL.value);
		return {
			isHandlerPersona:
				hasAll || permissions.has(PERMISSIONS.BILLING_CLOSE.value),
			isAccountsPersona:
				hasAll || permissions.has(PERMISSIONS.BILLING_ACCOUNTS_CLOSE.value),
		};
	}

	// Closing is per-persona: the Handler closing their side only locks the
	// invoice for Handler-side actors, Accounts closing only for
	// Accounts-side actors. An actor holding neither close permission falls
	// back to the invoice being fully closed. This is the one place that
	// actually enforces read-only - the frontend hiding Edit/Delete is just a
	// convenience, not the real guarantee.
	private async assertNotClosedForActor(
		invoice: { handlerClosedAt: Date | null; accountsClosedAt: Date | null },
		actorId: string
	) {
		const { isHandlerPersona, isAccountsPersona } =
			await this.getActorPersona(actorId);

		const closedForActor =
			isHandlerPersona || isAccountsPersona
				? (isHandlerPersona && !!invoice.handlerClosedAt) ||
					(isAccountsPersona && !!invoice.accountsClosedAt)
				: !!(invoice.handlerClosedAt && invoice.accountsClosedAt);

		if (closedForActor) {
			throw new BadRequestException(
				'This invoice is closed and read-only. Reopen it first to make changes.'
			);
		}
	}

	private buildCloseMessage(
		closedBy: 'Handler' | 'Accounts',
		status: InvoicePaymentStatus,
		otherSideAlreadyClosed: boolean
	): string {
		const settled = status === InvoicePaymentStatus.FULLY_PAID;
		const settledPhrase = settled
			? 'Invoice fully settled'
			: 'Invoice marked as closed despite a pending balance';

		if (otherSideAlreadyClosed) {
			return `${settledPhrase} and closed by ${closedBy}. Both sides have signed off - this invoice is now closed and read-only.`;
		}
		const waitingOn = closedBy === 'Handler' ? 'Accounts' : 'Handler';
		return `${settledPhrase}, closed by ${closedBy}. Waiting on ${waitingOn} to close their side.`;
	}

	// ── Access control ──

	// Mirrors the goods-PO access rule everywhere else: throws (not-found, so
	// it doesn't confirm the invoice's existence to someone outside their
	// scope) if actorId can't see the PO this invoice belongs to.
	private async assertAccessible(purchaseOrderId: string, actorId: string) {
		const accessWhere = await buildPoAccessWhere(this.prisma, actorId);
		const po = await this.prisma.purchaseOrder.findFirst({
			where: { AND: [{ id: purchaseOrderId }, accessWhere] },
			select: { id: true },
		});
		if (!po) {
			throw new NotFoundException('Supplier invoice not found');
		}
	}

	// ── Computation helpers ──

	private computeAmounts(dto: {
		amount?: number;
		exchangeRate: number;
		vatRate: string;
	}) {
		const vatFraction =
			VAT_RATE_OPTIONS.find((opt) => opt.value === dto.vatRate)?.rate ?? 0;
		const amountRo = (dto.amount ?? 0) * dto.exchangeRate;
		const vatAmountRo = amountRo * vatFraction;
		const totalWithVatRo = amountRo + vatAmountRo;

		return { vatAmountRo, totalWithVatRo };
	}

	// Payments don't carry their own exchange rate. OMR is the same currency
	// as RO (1:1), so those payments are already RO-denominated; any other
	// currency (USD) is converted using the invoice's own exchangeRate - the
	// only conversion rate this invoice has - rather than being added to the
	// RO total unconverted.
	private computeStatus(
		finalPayableRo: number,
		payments: { amount: number; currency: string }[],
		dueDate: Date,
		exchangeRate: number
	): InvoicePaymentStatus {
		const paidSoFar = payments.reduce((sum, p) => {
			const rate = p.currency === 'OMR' ? 1 : exchangeRate;
			return sum + p.amount * rate;
		}, 0);
		const pending = Math.max(finalPayableRo - paidSoFar, 0);

		if (paidSoFar <= 0) {
			return dueDate < new Date()
				? InvoicePaymentStatus.OVERDUE
				: InvoicePaymentStatus.PAYMENT_PENDING;
		}
		if (pending <= 0) {
			return InvoicePaymentStatus.FULLY_PAID;
		}
		return dueDate < new Date()
			? InvoicePaymentStatus.OVERDUE
			: InvoicePaymentStatus.PARTIALLY_PAID;
	}
}
