import { Injectable } from '@nestjs/common';
import { AuditLogCategory } from '@repo/db';
import { BillingAuditActivity } from '@repo/enums';
import type { AuditFieldChange, AuditValue } from '@repo/types';
import { addAuditField, diffAuditField } from 'src/audit-logs/audit-diff.util';
import { AuditEmitter } from 'src/audit-logs/audit-emitter.service';
import { PrismaService } from 'src/prisma/prisma.service';

const AUDIT_INCLUDE = {
	purchaseOrder: { select: { id: true, poNumber: true } },
	payments: true,
} as const;

export type SupplierInvoiceSnapshot = NonNullable<
	Awaited<ReturnType<BillingAuditService['findSnapshot']>>
>;

@Injectable()
export class BillingAuditService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditEmitter: AuditEmitter
	) {}

	findSnapshot(id: string) {
		return this.prisma.supplierInvoice.findUnique({
			where: { id },
			include: AUDIT_INCLUDE,
		});
	}

	emitCreated(params: {
		invoiceId: string;
		actorId: string;
		snapshot: SupplierInvoiceSnapshot;
	}) {
		this.emit({
			invoiceId: params.invoiceId,
			actorId: params.actorId,
			activity: BillingAuditActivity.CREATED,
			description: params.snapshot.invoiceNumber,
			changes: this.buildCreateChanges(params.snapshot),
		});
	}

	emitUpdated(params: {
		invoiceId: string;
		actorId: string;
		before: SupplierInvoiceSnapshot;
		after: SupplierInvoiceSnapshot;
	}) {
		const changes = this.buildUpdateChanges(params.before, params.after);
		if (changes.length > 0) {
			this.emit({
				invoiceId: params.invoiceId,
				actorId: params.actorId,
				activity: BillingAuditActivity.UPDATED,
				changes,
			});
		}
	}

	emitHandlerClosed(params: { invoiceId: string; actorId: string }) {
		this.emit({
			invoiceId: params.invoiceId,
			actorId: params.actorId,
			activity: BillingAuditActivity.HANDLER_CLOSED,
			description: 'Marked as closed by handler',
		});
	}

	emitAccountsClosed(params: { invoiceId: string; actorId: string }) {
		this.emit({
			invoiceId: params.invoiceId,
			actorId: params.actorId,
			activity: BillingAuditActivity.ACCOUNTS_CLOSED,
			description: 'Marked as closed by accounts',
		});
	}

	emitReopened(params: {
		invoiceId: string;
		actorId: string;
		side?: 'handler' | 'accounts';
	}) {
		const description =
			params.side === 'handler'
				? 'Handler side reopened'
				: params.side === 'accounts'
					? 'Accounts side reopened'
					: 'Invoice reopened';
		this.emit({
			invoiceId: params.invoiceId,
			actorId: params.actorId,
			activity: BillingAuditActivity.REOPENED,
			description,
		});
	}

	emitDeleted(params: {
		invoiceId: string;
		actorId: string;
		snapshot: SupplierInvoiceSnapshot;
	}) {
		const { snapshot } = params;
		this.emit({
			invoiceId: params.invoiceId,
			actorId: params.actorId,
			activity: BillingAuditActivity.DELETED,
			description: `${snapshot.invoiceNumber} deleted`,
			changes: [
				{ field: 'invoiceNumber', from: snapshot.invoiceNumber, to: null },
				{
					field: 'purchaseOrder',
					from: snapshot.purchaseOrder.poNumber,
					to: null,
				},
				{
					field: 'totalWithVatRo',
					from: Number(snapshot.totalWithVatRo),
					to: null,
				},
			],
		});
	}

	// ── Private helpers ──

	private emit(params: {
		invoiceId: string;
		actorId: string;
		activity: BillingAuditActivity;
		description?: string;
		changes?: AuditFieldChange[];
	}) {
		this.auditEmitter.emit({
			entity: AuditLogCategory.BILLING,
			activity: params.activity,
			billingInvoiceId: params.invoiceId,
			performedByUserId: params.actorId,
			description: params.description ?? null,
			meta: params.changes,
		});
	}

	private buildCreateChanges(
		invoice: SupplierInvoiceSnapshot
	): AuditFieldChange[] {
		const changes: AuditFieldChange[] = [];
		const add = (field: string, value: AuditValue) =>
			addAuditField(changes, field, value);

		add('purchaseOrder', invoice.purchaseOrder.poNumber);
		add('invoiceNumber', invoice.invoiceNumber);
		add(
			'dueDate',
			invoice.dueDate ? invoice.dueDate.toISOString().slice(0, 10) : null
		);
		add('currency', invoice.currency);
		add('totalWithVatRo', Number(invoice.totalWithVatRo));
		add('finalPayableRo', Number(invoice.finalPayableRo));

		if (invoice.payments.length > 0) {
			changes.push({
				field: 'payments',
				from: null,
				to: `${invoice.payments.length} payment(s) logged`,
			});
		}

		return changes;
	}

	private buildUpdateChanges(
		old: SupplierInvoiceSnapshot,
		updated: SupplierInvoiceSnapshot
	): AuditFieldChange[] {
		const changes: AuditFieldChange[] = [];
		const diff = (field: string, from: AuditValue, to: AuditValue) =>
			diffAuditField(changes, field, from, to);

		diff('invoiceNumber', old.invoiceNumber, updated.invoiceNumber);
		diff(
			'dueDate',
			old.dueDate ? old.dueDate.toISOString().slice(0, 10) : null,
			updated.dueDate ? updated.dueDate.toISOString().slice(0, 10) : null
		);
		diff('currency', old.currency, updated.currency);
		diff('status', old.status, updated.status);
		diff(
			'finalPayableRo',
			Number(old.finalPayableRo),
			Number(updated.finalPayableRo)
		);
		diff(
			'totalWithVatRo',
			Number(old.totalWithVatRo),
			Number(updated.totalWithVatRo)
		);
		diff('remark', old.remark ?? null, updated.remark ?? null);

		if (old.payments.length !== updated.payments.length) {
			changes.push({
				field: 'payments',
				from: `${old.payments.length} payment(s)`,
				to: `${updated.payments.length} payment(s)`,
			});
		}

		return changes;
	}
}
