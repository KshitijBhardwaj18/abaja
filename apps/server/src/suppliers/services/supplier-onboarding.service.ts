import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditLogCategory, Prisma } from '@repo/db';
import { SupplierOnboardingAuditActivity } from '@repo/enums';
import type { AuditFieldChange } from '@repo/types';
import { AuditEvents } from 'src/audit-logs/audit-logs.events';
import { AuditLogsService } from 'src/audit-logs/audit-logs.service';
import { PrismaService } from 'src/prisma/prisma.service';
import type {
	ReviewOnboardingDto,
	UpdateAddressesDto,
	UpdateCompanyDto,
	UpdateContactsDto,
} from '../dto/onboarding.dto';

const ONBOARDING_REQUIREMENTS = {
	company: ['legalEntityName', 'registrationNumber'],
	primaryContact: ['name', 'email', 'phone'],
	registeredAddress: ['addressLine1', 'city', 'state', 'postalCode', 'country'],
} as const;

const COMPANY_FIELDS = [
	'legalEntityName',
	'registrationNumber',
	'website',
	'yearEstablished',
	'employeeCount',
	'annualRevenue',
	'businessDescription',
] as const;

const CONTACT_FIELDS = ['name', 'email', 'phone', 'designation'] as const;

const ADDRESS_FIELDS = [
	'addressLine1',
	'addressLine2',
	'city',
	'state',
	'postalCode',
	'country',
	'isDefault',
] as const;

const ONBOARDING_INCLUDE = {
	profile: true,
	contacts: true,
	addresses: {
		orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
	},
	categories: { include: { category: true } },
} satisfies Prisma.SupplierInclude;

type SupplierWithOnboarding = Prisma.SupplierGetPayload<{
	include: typeof ONBOARDING_INCLUDE;
}>;

type LastEdited = Awaited<ReturnType<AuditLogsService['latest']>>;

const isFilled = (value: unknown): boolean =>
	value !== null && value !== undefined && String(value).trim() !== '';

const emptyToNull = (value?: string | null) => {
	if (value === null || value === undefined) return null;
	const trimmed = value.trim();
	return trimmed === '' ? null : trimmed;
};

const normalizeAuditValue = (
	value: unknown
): string | number | boolean | null => {
	if (value === null || value === undefined) return null;
	if (typeof value === 'string') return emptyToNull(value);
	if (typeof value === 'number' || typeof value === 'boolean') return value;
	const str = String(value);
	const num = Number(str);
	return Number.isNaN(num) ? str : num;
};

const countFilled = (
	source: Record<string, unknown> | null | undefined,
	fields: readonly string[]
) => {
	const filled = source
		? fields.filter((field) => isFilled(source[field])).length
		: 0;
	return {
		filled,
		required: fields.length,
		complete: filled === fields.length,
	};
};

@Injectable()
export class SupplierOnboardingService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditLogs: AuditLogsService,
		private readonly eventEmitter: EventEmitter2
	) {}

	async getOnboarding(supplierId: string) {
		const supplier = await this.loadSupplier(supplierId);
		const lastEdited = await this.auditLogs.latest(
			AuditLogCategory.SUPPLIER,
			supplierId
		);
		return this.toResponse(supplier, lastEdited);
	}

	async saveCompany(
		supplierId: string,
		actorId: string,
		dto: UpdateCompanyDto
	) {
		await this.assertEditable(supplierId);
		const current = await this.prisma.supplierProfile.findUnique({
			where: { supplierId },
		});
		const changes = this.diffRecord(
			current,
			dto as Record<string, unknown>,
			COMPANY_FIELDS
		);
		await this.prisma.$transaction(async (tx) => {
			await tx.supplierProfile.upsert({
				where: { supplierId },
				create: { supplierId, ...dto },
				update: { ...dto },
			});
		});
		if (changes.length) {
			this.emitSupplierAudit({
				supplierId,
				actorId,
				activity: SupplierOnboardingAuditActivity.COMPANY_UPDATED,
				changes,
			});
		}
		await this.recomputeAndAdvance(supplierId, changes.length > 0);
		return this.getOnboarding(supplierId);
	}

	async saveContacts(
		supplierId: string,
		actorId: string,
		dto: UpdateContactsDto
	) {
		await this.assertEditable(supplierId);
		const existing = await this.prisma.supplierContact.findMany({
			where: { supplierId },
		});
		const byType = new Map<
			(typeof dto.contacts)[number]['type'],
			(typeof dto.contacts)[number]
		>();
		for (const contact of dto.contacts) {
			byType.set(contact.type, contact);
		}
		const changes = this.diffContacts(
			existing,
			byType as unknown as Map<string, Record<string, unknown>>
		);
		await this.prisma.$transaction(async (tx) => {
			for (const contact of byType.values()) {
				const data = {
					name: emptyToNull(contact.name),
					email: emptyToNull(contact.email),
					phone: emptyToNull(contact.phone),
					designation: emptyToNull(contact.designation),
				};
				// Drop a contact role that's been emptied; otherwise upsert it.
				if (Object.values(data).every((value) => value === null)) {
					await tx.supplierContact.deleteMany({
						where: { supplierId, type: contact.type },
					});
					continue;
				}
				await tx.supplierContact.upsert({
					where: {
						supplierId_type: { supplierId, type: contact.type },
					},
					create: { supplierId, type: contact.type, ...data },
					update: data,
				});
			}
		});
		if (changes.length) {
			this.emitSupplierAudit({
				supplierId,
				actorId,
				activity: SupplierOnboardingAuditActivity.CONTACTS_UPDATED,
				changes,
			});
		}
		await this.recomputeAndAdvance(supplierId, changes.length > 0);
		return this.getOnboarding(supplierId);
	}

	async saveAddresses(
		supplierId: string,
		actorId: string,
		dto: UpdateAddressesDto
	) {
		await this.assertEditable(supplierId);

		const existing = await this.prisma.supplierAddress.findMany({
			where: { supplierId },
			orderBy: [{ isDefault: 'desc' }, { createdAt: 'asc' }],
		});
		const existingIds = new Set(existing.map((address) => address.id));

		const cleaned = dto.addresses
			.map((address) => ({
				id: address.id && existingIds.has(address.id) ? address.id : undefined,
				isDefault: address.isDefault ?? false,
				addressLine1: emptyToNull(address.addressLine1),
				addressLine2: emptyToNull(address.addressLine2),
				city: emptyToNull(address.city),
				state: emptyToNull(address.state),
				postalCode: emptyToNull(address.postalCode),
				country: emptyToNull(address.country),
			}))
			.filter((address) =>
				[
					address.addressLine1,
					address.addressLine2,
					address.city,
					address.state,
					address.postalCode,
					address.country,
				].some((value) => value !== null)
			);

		const markedDefault = cleaned.findIndex((address) => address.isDefault);
		const defaultIndex = markedDefault === -1 ? 0 : markedDefault;
		const normalized = cleaned.map((address, index) => ({
			...address,
			isDefault: index === defaultIndex,
		}));

		const changes = this.diffAddresses(existing, normalized);

		const keptIds = new Set(
			normalized
				.map((address) => address.id)
				.filter((id): id is string => Boolean(id))
		);
		const removedIds = existing
			.filter((address) => !keptIds.has(address.id))
			.map((address) => address.id);

		await this.prisma.$transaction(async (tx) => {
			if (removedIds.length) {
				await tx.supplierAddress.deleteMany({
					where: { id: { in: removedIds } },
				});
			}
			for (const { id, ...data } of normalized) {
				if (id) {
					await tx.supplierAddress.update({ where: { id }, data });
				} else {
					await tx.supplierAddress.create({ data: { supplierId, ...data } });
				}
			}
		});
		if (changes.length) {
			this.emitSupplierAudit({
				supplierId,
				actorId,
				activity: SupplierOnboardingAuditActivity.ADDRESSES_UPDATED,
				changes,
			});
		}
		await this.recomputeAndAdvance(supplierId, changes.length > 0);
		return this.getOnboarding(supplierId);
	}

	async submitForReview(supplierId: string, actorId: string) {
		const supplier = await this.loadSupplier(supplierId);
		const { percent } = this.computeCompletion(supplier);
		if (percent < 100) {
			throw new BadRequestException(
				'Complete all required sections before submitting for review'
			);
		}
		const submittable: SupplierWithOnboarding['onboardingStatus'][] = [
			'IN_PROGRESS',
			'REJECTED',
			'APPROVED',
		];
		if (!submittable.includes(supplier.onboardingStatus)) {
			throw new BadRequestException(
				`Cannot submit for review from status ${supplier.onboardingStatus}`
			);
		}
		await this.prisma.$transaction(async (tx) => {
			await tx.supplier.update({
				where: { id: supplierId },
				data: {
					onboardingStatus: 'UNDER_REVIEW',
					completionPercent: percent,
					submittedAt: new Date(),
					reviewedAt: null,
					reviewedById: null,
					reviewNote: null,
				},
			});
		});
		this.emitSupplierAudit({
			supplierId,
			actorId,
			activity: SupplierOnboardingAuditActivity.SUBMITTED,
		});
		return this.getOnboarding(supplierId);
	}

	async review(
		supplierId: string,
		reviewerId: string,
		dto: ReviewOnboardingDto
	) {
		const supplier = await this.loadSupplier(supplierId);
		if (supplier.onboardingStatus !== 'UNDER_REVIEW') {
			throw new BadRequestException(
				'Only suppliers under review can be approved or rejected'
			);
		}
		const approve = dto.decision === 'APPROVE';
		const note = emptyToNull(dto.note);
		if (!approve && !note) {
			throw new BadRequestException('A reason is required when rejecting');
		}
		const nextStatus = approve ? 'APPROVED' : 'REJECTED';
		await this.prisma.$transaction(async (tx) => {
			await tx.supplier.update({
				where: { id: supplierId },
				data: {
					onboardingStatus: nextStatus,
					reviewedById: reviewerId,
					reviewedAt: new Date(),
					reviewNote: note,
				},
			});
		});
		this.emitSupplierAudit({
			supplierId,
			actorId: reviewerId,
			activity: approve
				? SupplierOnboardingAuditActivity.APPROVED
				: SupplierOnboardingAuditActivity.REJECTED,
			description: note,
		});
		return this.getOnboarding(supplierId);
	}

	async getAuditLog(
		supplierId: string,
		params?: { cursor?: string; limit?: number }
	) {
		await this.assertSupplierExists(supplierId);
		const page = await this.auditLogs.list(
			AuditLogCategory.SUPPLIER,
			supplierId,
			params
		);
		return {
			items: page.items.map((entry) => ({
				id: entry.id,
				activity: entry.activity,
				description: entry.description,
				metadata: entry.metadata,
				createdAt: entry.createdAt,
				user: entry.user,
			})),
			nextCursor: page.nextCursor,
		};
	}

	private emitSupplierAudit(params: {
		supplierId: string;
		actorId: string;
		activity: SupplierOnboardingAuditActivity;
		changes?: AuditFieldChange[];
		description?: string | null;
	}) {
		this.eventEmitter.emit(AuditEvents.LOG, {
			entity: AuditLogCategory.SUPPLIER,
			activity: params.activity,
			supplierId: params.supplierId,
			performedByUserId: params.actorId,
			description: params.description ?? null,
			meta: params.changes,
		});
	}

	async resolveSupplierId(userId: string) {
		const link = await this.prisma.supplierUser.findUnique({
			where: { userId },
			select: { supplierId: true },
		});
		if (!link) {
			throw new ForbiddenException('This account is not linked to a supplier');
		}
		return link.supplierId;
	}

	private diffRecord(
		current: Record<string, unknown> | null | undefined,
		next: Record<string, unknown>,
		fields: readonly string[]
	): AuditFieldChange[] {
		const changes: AuditFieldChange[] = [];
		for (const field of fields) {
			if (!(field in next)) continue;
			const from = normalizeAuditValue(current?.[field]);
			const to = normalizeAuditValue(next[field]);
			if (from !== to) changes.push({ field, from, to });
		}
		return changes;
	}

	private diffContacts(
		existing: { type: string; [key: string]: unknown }[],
		desired: Map<string, Record<string, unknown>>
	): AuditFieldChange[] {
		const changes: AuditFieldChange[] = [];
		const existingByType = new Map(existing.map((c) => [c.type, c]));
		for (const [type, contact] of desired) {
			const current = existingByType.get(type) ?? null;
			for (const key of CONTACT_FIELDS) {
				const from = normalizeAuditValue(current?.[key]);
				const to = normalizeAuditValue(contact[key]);
				if (from !== to) changes.push({ field: `${type}.${key}`, from, to });
			}
		}
		return changes;
	}

	private diffAddresses(
		existing: Record<string, unknown>[],
		normalized: Array<Record<string, unknown> & { id?: string }>
	): AuditFieldChange[] {
		const summarize = (address: Record<string, unknown>) =>
			ADDRESS_FIELDS.filter((field) => field !== 'isDefault')
				.map((field) => normalizeAuditValue(address[field]))
				.filter((value) => value !== null && value !== '')
				.join(', ');

		const existingById = new Map(
			existing.map((address) => [address.id as string, address])
		);
		const changes: AuditFieldChange[] = [];
		const matched = new Set<string>();

		normalized.forEach((address, index) => {
			const previous = address.id ? existingById.get(address.id) : undefined;
			if (!previous) {
				changes.push({
					field: `address.add.${index}`,
					from: null,
					to: summarize(address),
				});
				return;
			}
			matched.add(address.id as string);
			for (const field of ADDRESS_FIELDS) {
				const from =
					field === 'isDefault'
						? Boolean(previous[field])
						: normalizeAuditValue(previous[field]);
				const to =
					field === 'isDefault'
						? Boolean(address[field])
						: normalizeAuditValue(address[field]);
				if (from !== to) {
					changes.push({ field: `address.edit.${index}.${field}`, from, to });
				}
			}
		});

		for (const address of existing) {
			if (!matched.has(address.id as string)) {
				changes.push({
					field: `address.remove.${address.id}`,
					from: summarize(address),
					to: null,
				});
			}
		}

		return changes;
	}

	private async assertEditable(supplierId: string) {
		const supplier = await this.prisma.supplier.findUnique({
			where: { id: supplierId },
			select: { onboardingStatus: true },
		});
		if (!supplier) {
			throw new NotFoundException('Supplier not found');
		}
		if (supplier.onboardingStatus === 'UNDER_REVIEW') {
			throw new BadRequestException(
				'This onboarding is under review and cannot be edited'
			);
		}
	}

	private async assertSupplierExists(supplierId: string) {
		const supplier = await this.prisma.supplier.findUnique({
			where: { id: supplierId },
			select: { id: true },
		});
		if (!supplier) {
			throw new NotFoundException('Supplier not found');
		}
	}

	private async loadSupplier(supplierId: string) {
		const supplier = await this.prisma.supplier.findUnique({
			where: { id: supplierId },
			include: ONBOARDING_INCLUDE,
		});
		if (!supplier) {
			throw new NotFoundException('Supplier not found');
		}
		return supplier;
	}

	private async recomputeAndAdvance(supplierId: string, hasChanges: boolean) {
		const supplier = await this.loadSupplier(supplierId);
		const { percent } = this.computeCompletion(supplier);
		const status = supplier.onboardingStatus;

		const revertToDraft =
			hasChanges &&
			(status === 'NOT_STARTED' ||
				status === 'AWAITING_SUPPLIER' ||
				status === 'APPROVED');
		const clearReview = hasChanges && status === 'APPROVED';

		await this.prisma.supplier.update({
			where: { id: supplierId },
			data: {
				completionPercent: percent,
				...(revertToDraft ? { onboardingStatus: 'IN_PROGRESS' as const } : {}),
				...(clearReview
					? {
							submittedAt: null,
							reviewedAt: null,
							reviewedById: null,
							reviewNote: null,
						}
					: {}),
			},
		});
	}

	private computeCompletion(supplier: SupplierWithOnboarding) {
		const sections = this.buildSections(supplier);
		const filled =
			sections.company.filled +
			sections.contacts.filled +
			sections.addresses.filled;
		const required =
			sections.company.required +
			sections.contacts.required +
			sections.addresses.required;
		const percent = required === 0 ? 0 : Math.round((filled / required) * 100);
		return { sections, filled, required, percent };
	}

	private toResponse(supplier: SupplierWithOnboarding, lastEdited: LastEdited) {
		const { sections, filled, required, percent } =
			this.computeCompletion(supplier);

		return {
			supplier: {
				id: supplier.id,
				code: supplier.code,
				name: supplier.name,
				email: supplier.email,
				country: supplier.country,
				types: supplier.types,
				categories: supplier.categories.map((c) => c.category.name),
				onboardingStatus: supplier.onboardingStatus,
				completionPercent: percent,
				submittedAt: supplier.submittedAt,
				reviewedAt: supplier.reviewedAt,
				reviewNote: supplier.reviewNote,
				createdAt: supplier.createdAt,
				lastEditedBy: lastEdited ? lastEdited.user : null,
				lastEditedAt: lastEdited?.createdAt ?? null,
			},
			completion: { percent, filled, required },
			sections,
		};
	}

	private buildSections(supplier: SupplierWithOnboarding) {
		const primaryContact =
			supplier.contacts.find((contact) => contact.type === 'PRIMARY') ?? null;
		const registeredAddress = supplier.addresses[0] ?? null;

		return {
			company: {
				data: supplier.profile,
				...countFilled(supplier.profile, ONBOARDING_REQUIREMENTS.company),
			},
			contacts: {
				data: supplier.contacts,
				...countFilled(primaryContact, ONBOARDING_REQUIREMENTS.primaryContact),
			},
			addresses: {
				data: supplier.addresses,
				...countFilled(
					registeredAddress,
					ONBOARDING_REQUIREMENTS.registeredAddress
				),
			},
		};
	}
}
