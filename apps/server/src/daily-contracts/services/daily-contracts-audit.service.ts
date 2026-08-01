import { Injectable } from '@nestjs/common';
import { AuditLogCategory } from '@repo/db';
import { DailyContractAuditActivity } from '@repo/enums';
import type { AuditFieldChange, AuditValue } from '@repo/types';
import { addAuditField, diffAuditField } from 'src/audit-logs/audit-diff.util';
import { AuditEmitter } from 'src/audit-logs/audit-emitter.service';
import { PrismaService } from 'src/prisma/prisma.service';

const AUDIT_INCLUDE = {
	organisation: { select: { id: true, name: true } },
	category: { select: { id: true, name: true } },
	supplier: { select: { id: true, name: true } },
} as const;

export type DailyContractSnapshot = NonNullable<
	Awaited<ReturnType<DailyContractsAuditService['findSnapshot']>>
>;

@Injectable()
export class DailyContractsAuditService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditEmitter: AuditEmitter
	) {}

	findSnapshot(id: string) {
		return this.prisma.dailyContract.findUnique({
			where: { id },
			include: AUDIT_INCLUDE,
		});
	}

	emitCreated(params: {
		dailyContractId: string;
		actorId: string;
		dcNumber: string;
		snapshot: DailyContractSnapshot;
	}) {
		this.emit({
			dailyContractId: params.dailyContractId,
			actorId: params.actorId,
			activity: DailyContractAuditActivity.CREATED,
			description: params.dcNumber,
			changes: this.buildCreateChanges(params.snapshot),
		});
	}

	emitUpdated(params: {
		dailyContractId: string;
		actorId: string;
		before: DailyContractSnapshot;
		after: DailyContractSnapshot;
	}) {
		const changes = this.buildUpdateChanges(params.before, params.after);
		if (changes.length > 0) {
			this.emit({
				dailyContractId: params.dailyContractId,
				actorId: params.actorId,
				activity: DailyContractAuditActivity.UPDATED,
				changes,
			});
		}
	}

	emitDeleted(params: {
		dailyContractId: string;
		actorId: string;
		snapshot: DailyContractSnapshot;
	}) {
		const { snapshot } = params;
		this.emit({
			dailyContractId: params.dailyContractId,
			actorId: params.actorId,
			activity: DailyContractAuditActivity.DELETED,
			description: `${snapshot.dcNumber} deleted`,
			changes: [
				{ field: 'dcNumber', from: snapshot.dcNumber, to: null },
				{
					field: 'organisation',
					from: snapshot.organisation?.name ?? null,
					to: null,
				},
				{
					field: 'contractAmount',
					from: Number(snapshot.contractAmount),
					to: null,
				},
			],
		});
	}

	emitItemLogged(params: {
		dailyContractId: string;
		actorId: string;
		dcNumber: string;
		itemName: string;
		quantity: number;
		uom: string;
		totalPrice: number;
	}) {
		this.emit({
			dailyContractId: params.dailyContractId,
			actorId: params.actorId,
			activity: DailyContractAuditActivity.ITEM_LOGGED,
			description: `Item logged on ${params.dcNumber}`,
			changes: [
				{ field: 'item', from: null, to: params.itemName },
				{
					field: 'quantity',
					from: null,
					to: `${params.quantity} ${params.uom}`,
				},
				{ field: 'totalPrice', from: null, to: params.totalPrice },
			],
		});
	}

	// ── Private helpers ──

	private emit(params: {
		dailyContractId: string;
		actorId: string;
		activity: DailyContractAuditActivity;
		description?: string;
		changes?: AuditFieldChange[];
	}) {
		this.auditEmitter.emit({
			entity: AuditLogCategory.DAILY_CONTRACT,
			activity: params.activity,
			dailyContractId: params.dailyContractId,
			performedByUserId: params.actorId,
			description: params.description ?? null,
			meta: params.changes,
		});
	}

	private buildCreateChanges(dc: DailyContractSnapshot): AuditFieldChange[] {
		const changes: AuditFieldChange[] = [];
		const add = (field: string, value: AuditValue) =>
			addAuditField(changes, field, value);

		add('organisation', dc.organisation?.name ?? null);
		add('category', dc.category?.name ?? null);
		add('supplier', dc.supplier?.name ?? null);
		add('contractAmount', Number(dc.contractAmount));
		add('poNumber', dc.poNumber);
		add('isoReference', dc.isoReference);
		add(
			'issueDate',
			dc.issueDate ? dc.issueDate.toISOString().slice(0, 10) : null
		);
		add('duration', dc.duration);
		add(
			'expiryDate',
			dc.expiryDate ? dc.expiryDate.toISOString().slice(0, 10) : null
		);
		add('deliveryTerms', dc.deliveryTerms);
		add('paymentTerms', dc.paymentTerms);
		add('deliverTo', dc.deliverTo);
		add('supplierContact', dc.supplierContact);
		add('notesSpecialTerms', dc.notesSpecialTerms);

		if (dc.termsAndConditions.length > 0) {
			add('termsAndConditions', `${dc.termsAndConditions.length} clause(s)`);
		}

		return changes;
	}

	private buildUpdateChanges(
		old: DailyContractSnapshot,
		updated: DailyContractSnapshot
	): AuditFieldChange[] {
		const changes: AuditFieldChange[] = [];
		const diff = (field: string, from: AuditValue, to: AuditValue) =>
			diffAuditField(changes, field, from, to);

		diff(
			'organisation',
			old.organisation?.name ?? null,
			updated.organisation?.name ?? null
		);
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

		const oldAmount = Number(old.contractAmount);
		const newAmount = Number(updated.contractAmount);
		if (oldAmount !== newAmount) {
			changes.push({
				field: 'contractAmount',
				from: oldAmount,
				to: newAmount,
			});
		}

		diff('poNumber', old.poNumber ?? null, updated.poNumber ?? null);
		diff(
			'isoReference',
			old.isoReference ?? null,
			updated.isoReference ?? null
		);
		diff(
			'issueDate',
			old.issueDate ? old.issueDate.toISOString().slice(0, 10) : null,
			updated.issueDate ? updated.issueDate.toISOString().slice(0, 10) : null
		);
		diff('duration', old.duration, updated.duration);
		diff(
			'expiryDate',
			old.expiryDate ? old.expiryDate.toISOString().slice(0, 10) : null,
			updated.expiryDate ? updated.expiryDate.toISOString().slice(0, 10) : null
		);
		diff(
			'deliveryTerms',
			old.deliveryTerms ?? null,
			updated.deliveryTerms ?? null
		);
		diff(
			'paymentTerms',
			old.paymentTerms ?? null,
			updated.paymentTerms ?? null
		);
		diff('deliverTo', old.deliverTo ?? null, updated.deliverTo ?? null);
		diff(
			'supplierContact',
			old.supplierContact ?? null,
			updated.supplierContact ?? null
		);
		diff(
			'notesSpecialTerms',
			old.notesSpecialTerms ?? null,
			updated.notesSpecialTerms ?? null
		);

		const oldTerms = old.termsAndConditions.sort().join('|');
		const newTerms = updated.termsAndConditions.sort().join('|');
		if (oldTerms !== newTerms) {
			changes.push({
				field: 'termsAndConditions',
				from: `${old.termsAndConditions.length} clause(s)`,
				to: `${updated.termsAndConditions.length} clause(s)`,
			});
		}

		return changes;
	}
}
