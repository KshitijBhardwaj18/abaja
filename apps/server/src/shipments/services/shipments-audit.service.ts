import { Injectable } from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditLogCategory } from '@repo/db';
import { ShipmentAuditActivity } from '@repo/enums';
import type { AuditFieldChange, AuditValue } from '@repo/types';
import { AuditEvents } from 'src/audit-logs/audit-logs.events';
import { PrismaService } from 'src/prisma/prisma.service';

const AUDIT_INCLUDE = {
	purchaseOrder: { select: { id: true, poNumber: true } },
	containerType: { select: { id: true, name: true } },
	deliveryOrganisation: { select: { id: true, name: true } },
	cargoItems: {
		include: { poLineItem: { select: { id: true, productName: true } } },
	},
} as const;

export type ShipmentSnapshot = NonNullable<
	Awaited<ReturnType<ShipmentsAuditService['findSnapshot']>>
>;

@Injectable()
export class ShipmentsAuditService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly eventEmitter: EventEmitter2
	) {}

	findSnapshot(id: string) {
		return this.prisma.freightRequest.findUnique({
			where: { id },
			include: AUDIT_INCLUDE,
		});
	}

	emitCreated(params: {
		freightRequestId: string;
		actorId: string;
		requestNumber: string;
		snapshot: ShipmentSnapshot;
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.CREATED,
			description: params.requestNumber,
			changes: this.buildCreateChanges(params.snapshot),
		});
	}

	emitUpdated(params: {
		freightRequestId: string;
		actorId: string;
		before: ShipmentSnapshot;
		after: ShipmentSnapshot;
	}) {
		const changes = this.buildUpdateChanges(params.before, params.after);
		if (changes.length > 0) {
			this.emit({
				freightRequestId: params.freightRequestId,
				actorId: params.actorId,
				activity: ShipmentAuditActivity.UPDATED,
				changes,
			});
		}
	}

	emitDeleted(params: {
		freightRequestId: string;
		actorId: string;
		snapshot: ShipmentSnapshot;
	}) {
		const { snapshot } = params;
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.DELETED,
			description: `${snapshot.requestNumber} deleted`,
			changes: [
				{ field: 'requestNumber', from: snapshot.requestNumber, to: null },
				{
					field: 'purchaseOrder',
					from: snapshot.purchaseOrder?.poNumber ?? null,
					to: null,
				},
				{
					field: 'modeOfTransport',
					from: snapshot.modeOfTransport,
					to: null,
				},
				{
					field: 'cargoItems',
					from: `${snapshot.cargoItems.length} item(s)`,
					to: null,
				},
			],
		});
	}

	// ── RFQ audit methods ──

	emitForwardersAdded(params: {
		freightRequestId: string;
		actorId: string;
		supplierNames: string[];
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.FORWARDERS_ADDED,
			description: `${params.supplierNames.length} forwarder(s) added`,
			changes: [
				{
					field: 'forwarders',
					from: null,
					to: params.supplierNames.join(', '),
				},
			],
		});
	}

	emitForwarderRemoved(params: {
		freightRequestId: string;
		actorId: string;
		supplierName: string;
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.FORWARDER_REMOVED,
			description: `${params.supplierName} removed`,
			changes: [{ field: 'forwarder', from: params.supplierName, to: null }],
		});
	}

	emitRfqSent(params: {
		freightRequestId: string;
		actorId: string;
		supplierNames: string[];
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.RFQ_SENT,
			description: `RFQ sent to ${params.supplierNames.length} forwarder(s)`,
			changes: [
				{
					field: 'sentTo',
					from: null,
					to: params.supplierNames.join(', '),
				},
			],
		});
	}

	emitQuoteReceived(params: {
		freightRequestId: string;
		actorId: string;
		supplierName: string;
		totalAddedCost: number | null;
	}) {
		const changes: AuditFieldChange[] = [
			{ field: 'supplier', from: null, to: params.supplierName },
		];
		if (params.totalAddedCost !== null) {
			changes.push({
				field: 'totalAddedCost',
				from: null,
				to: params.totalAddedCost,
			});
		}
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.QUOTE_RECEIVED,
			description: `Quote received from ${params.supplierName}`,
			changes,
		});
	}

	emitAwarded(params: {
		freightRequestId: string;
		actorId: string;
		supplierName: string;
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.AWARDED,
			description: `Awarded to ${params.supplierName}`,
			changes: [
				{
					field: 'awardedSupplier',
					from: null,
					to: params.supplierName,
				},
			],
		});
	}

	emitUnawarded(params: {
		freightRequestId: string;
		actorId: string;
		supplierName: string;
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.UNAWARDED,
			description: `Award removed from ${params.supplierName}`,
			changes: [
				{
					field: 'awardedSupplier',
					from: params.supplierName,
					to: null,
				},
			],
		});
	}

	emitReminderSent(params: {
		freightRequestId: string;
		actorId: string;
		supplierNames: string[];
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.REMINDER_SENT,
			description: `Reminder sent to ${params.supplierNames.length} forwarder(s)`,
			changes: [
				{
					field: 'remindedForwarders',
					from: null,
					to: params.supplierNames.join(', '),
				},
			],
		});
	}

	// ── Quote field audit methods ──

	emitQuoteFieldAdded(params: {
		freightRequestId: string;
		actorId: string;
		fieldName: string;
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.QUOTE_FIELD_ADDED,
			description: `Quote field "${params.fieldName}" added`,
			changes: [{ field: 'quoteField', from: null, to: params.fieldName }],
		});
	}

	emitQuoteFieldRenamed(params: {
		freightRequestId: string;
		actorId: string;
		oldName: string;
		newName: string;
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.QUOTE_FIELD_RENAMED,
			description: 'Quote field renamed',
			changes: [
				{ field: 'quoteField', from: params.oldName, to: params.newName },
			],
		});
	}

	emitQuoteFieldDeleted(params: {
		freightRequestId: string;
		actorId: string;
		fieldName: string;
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.QUOTE_FIELD_DELETED,
			description: `Quote field "${params.fieldName}" deleted`,
			changes: [{ field: 'quoteField', from: params.fieldName, to: null }],
		});
	}

	// ── Freight PO audit methods ──

	emitPoCreated(params: {
		freightRequestId: string;
		actorId: string;
		poNumber: string;
		supplierName: string;
	}) {
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: ShipmentAuditActivity.PO_CREATED,
			description: `Freight PO ${params.poNumber} created`,
			changes: [
				{ field: 'poNumber', from: null, to: params.poNumber },
				{ field: 'supplier', from: null, to: params.supplierName },
			],
		});
	}

	emitPoUpdated(params: {
		freightRequestId: string;
		actorId: string;
		poNumber: string;
		before: {
			etdDate: Date | null;
			etaDate: Date | null;
			subject: string | null;
			documentRef: string | null;
			paymentTerms: string | null;
			termsAndConditions: string[] | null;
		};
		dto: {
			etdDate?: string;
			etaDate?: string;
			subject?: string;
			documentRef?: string;
			paymentTerms?: string;
			termsAndConditions?: string[];
			documentTypeIds?: string[];
		};
	}) {
		const { before, dto } = params;
		const changes: AuditFieldChange[] = [];

		const diff = (
			field: string,
			from: string | null,
			to: string | undefined
		) => {
			if (to === undefined) return;
			const f = from ?? null;
			const t = to ?? null;
			if (f !== t) {
				changes.push({ field, from: f, to: t });
			}
		};

		diff(
			'etdDate',
			before.etdDate ? before.etdDate.toISOString().slice(0, 10) : null,
			dto.etdDate
		);
		diff(
			'etaDate',
			before.etaDate ? before.etaDate.toISOString().slice(0, 10) : null,
			dto.etaDate
		);
		diff('subject', before.subject, dto.subject);
		diff('documentRef', before.documentRef, dto.documentRef);
		diff('paymentTerms', before.paymentTerms, dto.paymentTerms);

		if (
			dto.termsAndConditions !== undefined &&
			JSON.stringify(before.termsAndConditions) !==
				JSON.stringify(dto.termsAndConditions)
		) {
			changes.push({
				field: 'termsAndConditions',
				from: before.termsAndConditions?.join('; ') || null,
				to: dto.termsAndConditions?.join('; ') || null,
			});
		}

		if (dto.documentTypeIds !== undefined) {
			changes.push({
				field: 'requiredDocuments',
				from: null,
				to: `${dto.documentTypeIds.length} document type(s)`,
			});
		}

		if (changes.length > 0) {
			this.emit({
				freightRequestId: params.freightRequestId,
				actorId: params.actorId,
				activity: ShipmentAuditActivity.PO_UPDATED,
				description: params.poNumber,
				changes: [...changes],
			});
		}
	}

	emitPoTransition(params: {
		freightRequestId: string;
		actorId: string;
		activity: ShipmentAuditActivity;
		poNumber: string;
		reason?: string;
		changes?: AuditFieldChange[];
	}) {
		const changes: AuditFieldChange[] = [
			{ field: 'poNumber', from: null, to: params.poNumber },
		];
		if (params.reason) {
			changes.push({ field: 'reason', from: null, to: params.reason });
		}
		if (params.changes) {
			changes.push(...params.changes);
		}
		this.emit({
			freightRequestId: params.freightRequestId,
			actorId: params.actorId,
			activity: params.activity,
			description: params.poNumber,
			changes,
		});
	}

	// ── Private helpers ──

	private emit(params: {
		freightRequestId: string;
		actorId: string;
		activity: ShipmentAuditActivity;
		description?: string;
		changes?: AuditFieldChange[];
	}) {
		this.eventEmitter.emit(AuditEvents.LOG, {
			entity: AuditLogCategory.FREIGHT_REQUEST,
			activity: params.activity,
			freightRequestId: params.freightRequestId,
			performedByUserId: params.actorId,
			description: params.description ?? null,
			meta: params.changes,
		});
	}

	private buildCreateChanges(s: ShipmentSnapshot): AuditFieldChange[] {
		const changes: AuditFieldChange[] = [];
		const add = (field: string, value: AuditValue) => {
			if (value !== null && value !== undefined && value !== '') {
				changes.push({ field, from: null, to: value });
			}
		};

		add('purchaseOrder', s.purchaseOrder?.poNumber ?? null);
		add('modeOfTransport', s.modeOfTransport);
		add('containerType', s.containerType?.name ?? null);
		add('loadType', s.loadType);
		add('serviceLevel', s.serviceLevel);
		add('commodity', s.commodity);
		add('pol', s.pol);
		add('pod', s.pod);
		add('originCity', s.originCity);
		add('destinationCity', s.destinationCity);
		add('borderCrossing', s.borderCrossing);
		add(
			'cargoReadyDate',
			s.cargoReadyDate ? s.cargoReadyDate.toISOString().slice(0, 10) : null
		);
		add(
			'needByDate',
			s.needByDate ? s.needByDate.toISOString().slice(0, 10) : null
		);
		add(
			'quoteDeadline',
			s.quoteDeadline ? s.quoteDeadline.toISOString().slice(0, 10) : null
		);
		add('pickupAddress', s.pickupAddress);
		add('deliveryOrganisation', s.deliveryOrganisation?.name ?? null);
		add('deliveryAddress', s.deliveryAddress);

		if (
			s.specialRequirements &&
			(s.specialRequirements as string[]).length > 0
		) {
			add(
				'specialRequirements',
				(s.specialRequirements as string[]).join(', ')
			);
		}

		if (s.cargoItems.length > 0) {
			const summary = s.cargoItems
				.map(
					(i) =>
						`${i.poLineItem?.productName ?? i.description ?? 'Unknown'} × ${Number(i.quantity)}`
				)
				.join(', ');
			changes.push({
				field: 'cargoItems',
				from: null,
				to: `${s.cargoItems.length} item(s): ${summary}`,
			});
		}

		return changes;
	}

	private buildUpdateChanges(
		old: ShipmentSnapshot,
		updated: ShipmentSnapshot
	): AuditFieldChange[] {
		const changes: AuditFieldChange[] = [];
		const diff = (field: string, from: AuditValue, to: AuditValue) => {
			const f = from ?? null;
			const t = to ?? null;
			if (String(f) !== String(t)) {
				changes.push({ field, from: f, to: t });
			}
		};

		diff('modeOfTransport', old.modeOfTransport, updated.modeOfTransport);
		diff(
			'containerType',
			old.containerType?.name ?? null,
			updated.containerType?.name ?? null
		);
		diff('loadType', old.loadType ?? null, updated.loadType ?? null);
		diff(
			'serviceLevel',
			old.serviceLevel ?? null,
			updated.serviceLevel ?? null
		);
		diff('commodity', old.commodity ?? null, updated.commodity ?? null);
		diff('pol', old.pol ?? null, updated.pol ?? null);
		diff('pod', old.pod ?? null, updated.pod ?? null);
		diff('originCity', old.originCity ?? null, updated.originCity ?? null);
		diff(
			'destinationCity',
			old.destinationCity ?? null,
			updated.destinationCity ?? null
		);
		diff(
			'borderCrossing',
			old.borderCrossing ?? null,
			updated.borderCrossing ?? null
		);
		diff(
			'cargoReadyDate',
			old.cargoReadyDate ? old.cargoReadyDate.toISOString().slice(0, 10) : null,
			updated.cargoReadyDate
				? updated.cargoReadyDate.toISOString().slice(0, 10)
				: null
		);
		diff(
			'needByDate',
			old.needByDate ? old.needByDate.toISOString().slice(0, 10) : null,
			updated.needByDate ? updated.needByDate.toISOString().slice(0, 10) : null
		);
		diff(
			'quoteDeadline',
			old.quoteDeadline ? old.quoteDeadline.toISOString().slice(0, 10) : null,
			updated.quoteDeadline
				? updated.quoteDeadline.toISOString().slice(0, 10)
				: null
		);
		diff(
			'pickupAddress',
			old.pickupAddress ?? null,
			updated.pickupAddress ?? null
		);
		diff(
			'deliveryOrganisation',
			old.deliveryOrganisation?.name ?? null,
			updated.deliveryOrganisation?.name ?? null
		);
		diff(
			'deliveryAddress',
			old.deliveryAddress ?? null,
			updated.deliveryAddress ?? null
		);

		const oldReqs = ((old.specialRequirements as string[]) ?? []).join(', ');
		const newReqs = ((updated.specialRequirements as string[]) ?? []).join(
			', '
		);
		if (oldReqs !== newReqs) {
			changes.push({
				field: 'specialRequirements',
				from: oldReqs || null,
				to: newReqs || null,
			});
		}

		const itemFingerprint = (items: ShipmentSnapshot['cargoItems']): string =>
			items
				.map(
					(i) =>
						`${i.poLineItemId}:${Number(i.quantity)}:${i.uom}:${Number(i.grossWeightKg ?? 0)}`
				)
				.sort()
				.join('|');

		if (
			itemFingerprint(old.cargoItems) !== itemFingerprint(updated.cargoItems)
		) {
			const summarize = (items: ShipmentSnapshot['cargoItems']) =>
				items
					.map(
						(i) =>
							`${i.poLineItem?.productName ?? i.description ?? 'Unknown'} × ${Number(i.quantity)}`
					)
					.join(', ');
			changes.push({
				field: 'cargoItems',
				from: `${old.cargoItems.length} item(s): ${summarize(old.cargoItems)}`,
				to: `${updated.cargoItems.length} item(s): ${summarize(updated.cargoItems)}`,
			});
		}

		return changes;
	}
}
