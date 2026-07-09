import {
	BadRequestException,
	Injectable,
	Logger,
	NotFoundException,
} from '@nestjs/common';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { AuditLogCategory, Prisma, SupplierStatus } from '@repo/db';
import { SupplierOnboardingAuditActivity } from '@repo/enums';
import { AuditEvents } from 'src/audit-logs/audit-logs.events';
import { sendSupplierInvite } from 'src/common/auth';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CreateSupplierDto } from '../dto/create-supplier.dto';
import type { SuppliersQueryDto } from '../dto/suppliers-query.dto';

const SUPPLIER_INCLUDE = {
	categories: {
		include: { category: true },
	},
} satisfies Prisma.SupplierInclude;
const SUPPLIER_LIST_INCLUDE = {
	categories: {
		include: { category: true },
	},
	supplierUsers: {
		select: {
			user: { select: { accounts: { select: { password: true } } } },
		},
	},
} satisfies Prisma.SupplierInclude;

const CODE_PREFIX = 'SUP-';
const CODE_PAD = 5;

@Injectable()
export class SuppliersService {
	private readonly logger = new Logger(SuppliersService.name);

	constructor(
		private readonly prisma: PrismaService,
		private readonly eventEmitter: EventEmitter2
	) {}

	async getSuppliers(query: SuppliersQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 20)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.SupplierWhereInput = {};
		if (query.search) {
			where.OR = [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ code: { contains: query.search, mode: 'insensitive' } },
				{ email: { contains: query.search, mode: 'insensitive' } },
			];
		}
		if (query.status) {
			where.onboardingStatus = query.status;
		}
		if (query.supplierStatus) {
			where.status = query.supplierStatus;
		}
		if (query.country) {
			where.country = query.country;
		}
		if (query.categoryId) {
			where.categories = { some: { categoryId: query.categoryId } };
		}
		if (query.type) {
			where.types = { has: query.type };
		}

		const [rows, totalCount] = await Promise.all([
			this.prisma.supplier.findMany({
				where,
				include: SUPPLIER_LIST_INCLUDE,
				skip,
				take: pageSize,
				orderBy: { name: 'asc' },
			}),
			this.prisma.supplier.count({ where }),
		]);

		const data = rows.map(({ supplierUsers, ...supplier }) => ({
			...supplier,
			hasPassword: supplierUsers.some((su) =>
				su.user.accounts.some((account) => account.password != null)
			),
		}));

		return { data, totalCount, page, limit: pageSize };
	}

	async getAllSuppliers() {
		return this.prisma.supplier.findMany({
			include: SUPPLIER_INCLUDE,
		});
	}

	async getStats() {
		const [total, onboarding, onboarded, blacklisted] = await Promise.all([
			this.prisma.supplier.count(),
			this.prisma.supplier.count({
				where: { onboardingStatus: 'IN_PROGRESS' },
			}),
			this.prisma.supplier.count({
				where: { onboardingStatus: 'APPROVED' },
			}),
			this.prisma.supplier.count({
				where: { status: 'INACTIVE' },
			}),
		]);
		return { total, onboarding, onboarded, blacklisted };
	}

	async createSupplier(dto: CreateSupplierDto, actorId: string) {
		const uniqueCategoryIds = await this.validateCategoryIds(dto.categoryIds);

		for (let attempt = 0; attempt < 5; attempt++) {
			try {
				// The email check and code read run inside the transaction; the
				// real integrity guards are the `email`/`code` @unique constraints,
				// which is why the P2002 handlers below remain the race backstop.
				const created = await this.prisma.$transaction(async (tx) => {
					const existingEmail = await tx.supplier.findUnique({
						where: { email: dto.email },
					});
					if (existingEmail) {
						throw new BadRequestException(
							`Supplier with email '${dto.email}' already exists`
						);
					}

					const code = await this.generateSupplierCode(tx);

					const supplier = await tx.supplier.create({
						data: {
							code,
							name: dto.name,
							email: dto.email,
							types: dto.types,
							country: dto.country,
							categories: uniqueCategoryIds.length
								? {
										create: uniqueCategoryIds.map((categoryId) => ({
											categoryId,
										})),
									}
								: undefined,
						},
						include: SUPPLIER_INCLUDE,
					});
					await tx.user.create({
						data: {
							name: dto.name,
							email: dto.email,
							userType: 'SUPPLIER',
							supplierUser: { create: { supplierId: supplier.id } },
						},
					});

					return supplier;
				});

				this.eventEmitter.emit(AuditEvents.LOG, {
					entity: AuditLogCategory.SUPPLIER,
					activity: SupplierOnboardingAuditActivity.CREATED,
					supplierId: created.id,
					performedByUserId: actorId,
					description: `${created.name} · ${created.country}`,
				});

				try {
					await this.sendInviteAndMark(created.id, created.email);
					this.eventEmitter.emit(AuditEvents.LOG, {
						entity: AuditLogCategory.SUPPLIER,
						activity: SupplierOnboardingAuditActivity.INVITE_SENT,
						supplierId: created.id,
						performedByUserId: actorId,
						description: created.email,
					});
					created.onboardingStatus = 'AWAITING_SUPPLIER';
				} catch (inviteError) {
					this.logger.error(
						`Supplier ${created.code} created but the invite could not be sent`,
						inviteError as Error
					);
				}

				return created;
			} catch (error) {
				if (this.isCodeCollision(error)) continue;
				if (this.isEmailCollision(error)) {
					throw new BadRequestException(
						`Supplier with email '${dto.email}' already exists`
					);
				}
				throw error;
			}
		}

		throw new BadRequestException(
			'Failed to generate a unique supplier code, please retry'
		);
	}

	async inviteSupplier(id: string, actorId: string) {
		const supplier = await this.prisma.supplier.findUnique({
			where: { id },
			select: { id: true, email: true },
		});
		if (!supplier) {
			throw new NotFoundException('Supplier not found');
		}

		await this.sendInviteAndMark(supplier.id, supplier.email);
		this.eventEmitter.emit(AuditEvents.LOG, {
			entity: AuditLogCategory.SUPPLIER,
			activity: SupplierOnboardingAuditActivity.INVITE_RESENT,
			supplierId: supplier.id,
			performedByUserId: actorId,
			description: supplier.email,
		});
		return { message: 'Onboarding invite sent' };
	}

	private async sendInviteAndMark(id: string, email: string) {
		await sendSupplierInvite(email);
		await this.prisma.supplier.update({
			where: { id },
			data: { onboardingStatus: 'AWAITING_SUPPLIER' },
		});
	}

	async toggleSupplierStatus(id: string) {
		const supplier = await this.prisma.supplier.findUnique({
			where: { id },
			select: { id: true, status: true },
		});
		if (!supplier) {
			throw new NotFoundException('Supplier not found');
		}

		const newStatus =
			supplier.status === SupplierStatus.ACTIVE
				? SupplierStatus.INACTIVE
				: SupplierStatus.ACTIVE;

		await this.prisma.supplier.update({
			where: { id },
			data: { status: newStatus },
		});

		return { message: 'Supplier status updated successfully' };
	}

	private async validateCategoryIds(categoryIds?: string[]) {
		const uniqueCategoryIds = [...new Set((categoryIds ?? []).filter(Boolean))];
		if (!uniqueCategoryIds.length) return uniqueCategoryIds;

		const categories = await this.prisma.category.findMany({
			where: { id: { in: uniqueCategoryIds } },
			select: { id: true },
		});
		const foundIds = new Set(categories.map((c) => c.id));
		const invalid = uniqueCategoryIds.filter((cid) => !foundIds.has(cid));
		if (invalid.length) {
			throw new BadRequestException(
				`Invalid category IDs: ${invalid.join(', ')}`
			);
		}
		return uniqueCategoryIds;
	}

	private async generateSupplierCode(
		client: Prisma.TransactionClient = this.prisma
	) {
		const latest = await client.supplier.findFirst({
			where: { code: { startsWith: CODE_PREFIX } },
			orderBy: { code: 'desc' },
			select: { code: true },
		});

		const lastNumber = latest
			? Number.parseInt(latest.code.slice(CODE_PREFIX.length), 10) || 0
			: 0;

		return `${CODE_PREFIX}${String(lastNumber + 1).padStart(CODE_PAD, '0')}`;
	}

	private isCodeCollision(error: unknown): boolean {
		return this.isUniqueViolationOn(error, 'code');
	}

	private isEmailCollision(error: unknown): boolean {
		return this.isUniqueViolationOn(error, 'email');
	}

	private isUniqueViolationOn(error: unknown, field: string): boolean {
		if (typeof error !== 'object' || error === null) return false;
		const { code, meta } = error as {
			code?: unknown;
			meta?: { target?: unknown };
		};
		return (
			code === 'P2002' &&
			Array.isArray(meta?.target) &&
			meta.target.includes(field)
		);
	}
}
