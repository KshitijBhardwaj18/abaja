import { Injectable } from '@nestjs/common';
import { AuditLogCategory } from '@repo/db';
import { CashPurchaseAuditActivity } from '@repo/enums';
import type { AuditFieldChange, AuditValue } from '@repo/types';
import { addAuditField, diffAuditField } from 'src/audit-logs/audit-diff.util';
import { AuditEmitter } from 'src/audit-logs/audit-emitter.service';
import { PrismaService } from 'src/prisma/prisma.service';

const AUDIT_INCLUDE = {
	requisition: { select: { id: true, requisitionNumber: true } },
	organisation: { select: { id: true, name: true } },
	site: { select: { id: true, name: true } },
	category: { select: { id: true, name: true } },
	supplier: { select: { id: true, name: true } },
	handler: { select: { id: true, name: true } },
	logOnBehalfOf: { select: { id: true, name: true } },
	items: {
		include: { item: { select: { id: true, name: true } } },
	},
} as const;

export type CashPurchaseSnapshot = NonNullable<
	Awaited<ReturnType<CashPurchasesAuditService['findSnapshot']>>
>;

@Injectable()
export class CashPurchasesAuditService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditEmitter: AuditEmitter
	) {}

	findSnapshot(id: string) {
		return this.prisma.cashPurchase.findUnique({
			where: { id },
			include: AUDIT_INCLUDE,
		});
	}

	emitCreated(params: {
		cashPurchaseId: string;
		actorId: string;
		cpNumber: string;
		snapshot: CashPurchaseSnapshot;
		hasReceipt: boolean;
	}) {
		this.emit({
			cashPurchaseId: params.cashPurchaseId,
			actorId: params.actorId,
			activity: CashPurchaseAuditActivity.CREATED,
			description: params.cpNumber,
			changes: this.buildCreateChanges(params.snapshot, params.hasReceipt),
		});
	}

	emitUpdated(params: {
		cashPurchaseId: string;
		actorId: string;
		before: CashPurchaseSnapshot;
		after: CashPurchaseSnapshot;
		receiptUploaded: boolean;
		receiptRemoved: boolean;
	}) {
		const changes = this.buildUpdateChanges(params.before, params.after, {
			receiptUploaded: params.receiptUploaded,
			receiptRemoved: params.receiptRemoved,
		});
		if (changes.length > 0) {
			this.emit({
				cashPurchaseId: params.cashPurchaseId,
				actorId: params.actorId,
				activity: CashPurchaseAuditActivity.UPDATED,
				changes,
			});
		}
	}

	emitDeleted(params: {
		cashPurchaseId: string;
		actorId: string;
		snapshot: CashPurchaseSnapshot;
	}) {
		const { snapshot } = params;
		this.emit({
			cashPurchaseId: params.cashPurchaseId,
			actorId: params.actorId,
			activity: CashPurchaseAuditActivity.DELETED,
			description: `${snapshot.cpNumber} deleted`,
			changes: [
				{ field: 'cpNumber', from: snapshot.cpNumber, to: null },
				{
					field: 'organisation',
					from: snapshot.organisation?.name ?? null,
					to: null,
				},
				{
					field: 'totalAmount',
					from: Number(snapshot.totalAmount),
					to: null,
				},
				{
					field: 'items',
					from: `${snapshot.items.length} item(s)`,
					to: null,
				},
			],
		});
	}

	// ── Private helpers ──

	private emit(params: {
		cashPurchaseId: string;
		actorId: string;
		activity: CashPurchaseAuditActivity;
		description?: string;
		changes?: AuditFieldChange[];
	}) {
		this.auditEmitter.emit({
			entity: AuditLogCategory.CASH_PURCHASE,
			activity: params.activity,
			cashPurchaseId: params.cashPurchaseId,
			performedByUserId: params.actorId,
			description: params.description ?? null,
			meta: params.changes,
		});
	}

	private buildCreateChanges(
		cp: CashPurchaseSnapshot,
		hasReceipt: boolean
	): AuditFieldChange[] {
		const changes: AuditFieldChange[] = [];
		const add = (field: string, value: AuditValue) =>
			addAuditField(changes, field, value);

		add('requisition', cp.requisition?.requisitionNumber ?? null);
		add('organisation', cp.organisation?.name ?? null);
		add('site', cp.site?.name ?? null);
		add('category', cp.category?.name ?? null);
		add('supplier', cp.supplier?.name ?? null);
		add('handler', cp.handler?.name ?? null);
		add('logOnBehalfOf', cp.logOnBehalfOf?.name ?? null);
		add(
			'purchaseDate',
			cp.purchaseDate ? cp.purchaseDate.toISOString().slice(0, 10) : null
		);
		add('totalAmount', Number(cp.totalAmount));
		add('receiptNumber', cp.receiptNumber);
		add('notes', cp.notes);

		if (hasReceipt) {
			add('receipt', 'Uploaded');
		}

		if (cp.items.length > 0) {
			const summary = cp.items
				.map(
					(i) => `${i.item?.name ?? 'Unknown'} × ${Number(i.quantity)} ${i.uom}`
				)
				.join(', ');
			changes.push({
				field: 'items',
				from: null,
				to: `${cp.items.length} item(s): ${summary}`,
			});
		}

		return changes;
	}

	private buildUpdateChanges(
		old: CashPurchaseSnapshot,
		updated: CashPurchaseSnapshot,
		receipt: { receiptUploaded: boolean; receiptRemoved: boolean }
	): AuditFieldChange[] {
		const changes: AuditFieldChange[] = [];
		const diff = (field: string, from: AuditValue, to: AuditValue) =>
			diffAuditField(changes, field, from, to);

		diff(
			'requisition',
			old.requisition?.requisitionNumber ?? null,
			updated.requisition?.requisitionNumber ?? null
		);
		diff(
			'organisation',
			old.organisation?.name ?? null,
			updated.organisation?.name ?? null
		);
		diff('site', old.site?.name ?? null, updated.site?.name ?? null);
		diff(
			'category',
			old.category?.name ?? null,
			updated.category?.name ?? null
		);
		diff(
			'supplier',
			old.supplier?.name ?? null,
			updated.supplier?.name ?? null
		);
		diff('handler', old.handler?.name ?? null, updated.handler?.name ?? null);
		diff(
			'logOnBehalfOf',
			old.logOnBehalfOf?.name ?? null,
			updated.logOnBehalfOf?.name ?? null
		);
		diff(
			'purchaseDate',
			old.purchaseDate ? old.purchaseDate.toISOString().slice(0, 10) : null,
			updated.purchaseDate
				? updated.purchaseDate.toISOString().slice(0, 10)
				: null
		);
		diff(
			'receiptNumber',
			old.receiptNumber ?? null,
			updated.receiptNumber ?? null
		);
		diff('notes', old.notes ?? null, updated.notes ?? null);

		const oldAmount = Number(old.totalAmount);
		const newAmount = Number(updated.totalAmount);
		if (oldAmount !== newAmount) {
			changes.push({ field: 'totalAmount', from: oldAmount, to: newAmount });
		}

		const itemFingerprint = (items: CashPurchaseSnapshot['items']): string =>
			items
				.map(
					(i) =>
						`${i.itemId}:${Number(i.quantity)}:${i.uom}:${Number(i.amount)}`
				)
				.sort()
				.join('|');

		if (itemFingerprint(old.items) !== itemFingerprint(updated.items)) {
			const summarize = (items: CashPurchaseSnapshot['items']) =>
				items
					.map(
						(i) =>
							`${i.item?.name ?? 'Unknown'} × ${Number(i.quantity)} ${i.uom}`
					)
					.join(', ');
			changes.push({
				field: 'items',
				from: `${old.items.length} item(s): ${summarize(old.items)}`,
				to: `${updated.items.length} item(s): ${summarize(updated.items)}`,
			});
		}

		if (receipt.receiptUploaded) {
			changes.push({
				field: 'receipt',
				from: old.receiptUrl ? 'Attached' : null,
				to: 'Uploaded',
			});
		} else if (receipt.receiptRemoved) {
			changes.push({ field: 'receipt', from: 'Attached', to: null });
		}

		return changes;
	}
}
