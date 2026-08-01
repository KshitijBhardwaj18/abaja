import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { DesignationNameEnum } from '@repo/enums';
import { PrismaService } from 'src/prisma/prisma.service';
import type {
	CreateOrganisationDto,
	UpdateOrganisationDto,
} from '../dto/create-organisation.dto';
import type { OrganisationsQueryDto } from '../dto/organisations-query.dto';

const ORGANISATION_INCLUDE = {
	siteLinks: {
		include: { site: true },
		orderBy: { site: { createdAt: 'asc' } },
	},
	categories: {
		include: { category: true },
	},
	factoryManager: { select: { id: true, name: true } },
} satisfies Prisma.OrganisationInclude;

@Injectable()
export class OrganisationsService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats(userId: string) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			include: {
				designation: true,
			},
		});
		if (!user) {
			throw new NotFoundException(`User with id '${userId}' not found`);
		}

		const where: Prisma.OrganisationWhereInput = {};
		const whereSite: Prisma.OrganisationSiteWhereInput = {};

		if (user.designation?.name === DesignationNameEnum.REQUESTER) {
			where.userOrganisations = {
				some: { userId },
			};
			whereSite.organisations = {
				some: { organisation: { userOrganisations: { some: { userId } } } },
			};
		}

		if (user.designation?.name === DesignationNameEnum.FACTORY_MANAGER) {
			where.factoryManagerId = userId;
			whereSite.organisations = {
				some: { organisation: { factoryManagerId: userId } },
			};
		}

		const [totalOrganisations, activeOrganisations, totalSites, activeSites] =
			await Promise.all([
				this.prisma.organisation.count({ where }),
				this.prisma.organisation.count({ where: { ...where, isActive: true } }),
				this.prisma.organisationSite.count({ where: whereSite }),
				this.prisma.organisationSite.count({
					where: { ...whereSite, isActive: true },
				}),
			]);

		return { totalOrganisations, activeOrganisations, totalSites, activeSites };
	}

	async getAllOrganisations() {
		return this.prisma.organisation.findMany({
			include: ORGANISATION_INCLUDE,
			orderBy: { name: 'asc' },
		});
	}

	async getOrganisationById(id: string) {
		const org = await this.prisma.organisation.findUnique({
			where: { id },
			include: ORGANISATION_INCLUDE,
		});
		if (!org) {
			throw new NotFoundException(`Organisation with id '${id}' not found`);
		}
		return org;
	}

	async getOrganisations(query: OrganisationsQueryDto, userId: string) {
		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			include: {
				designation: true,
			},
		});

		if (!user) {
			throw new NotFoundException(`User with id '${userId}' not found`);
		}

		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 20)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.OrganisationWhereInput = {};

		if (user.designation?.name === DesignationNameEnum.REQUESTER) {
			where.userOrganisations = {
				some: {
					userId,
				},
			};
		}

		if (user.designation?.name === DesignationNameEnum.FACTORY_MANAGER) {
			where.factoryManagerId = userId;
		}

		if (query.search) {
			where.OR = [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ code: { contains: query.search, mode: 'insensitive' } },
			];
		}
		if (query.categoryId) {
			where.categories = {
				some: { categoryId: query.categoryId },
			};
		}
		if (query.isFMApprovalRequired !== undefined) {
			where.isFMApprovalRequired = query.isFMApprovalRequired;
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.organisation.findMany({
				where,
				include: ORGANISATION_INCLUDE,
				skip,
				take: pageSize,
				orderBy: { name: 'asc' },
			}),
			this.prisma.organisation.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async createOrganisation(dto: CreateOrganisationDto) {
		const existing = await this.prisma.organisation.findUnique({
			where: { code: dto.code },
		});
		if (existing) {
			throw new BadRequestException(
				`Organisation with code '${dto.code}' already exists`
			);
		}

		await this.validateFactoryManager(
			dto.isFMApprovalRequired,
			dto.factoryManagerId
		);

		const uniqueCategoryIds = [
			...new Set((dto.categoryIds ?? []).filter(Boolean)),
		];

		if (uniqueCategoryIds.length) {
			const categories = await this.prisma.category.findMany({
				where: { id: { in: uniqueCategoryIds } },
				select: { id: true },
			});
			const foundIds = new Set(categories.map((c) => c.id));
			const invalid = uniqueCategoryIds.filter((id) => !foundIds.has(id));
			if (invalid.length) {
				throw new BadRequestException(
					`Invalid category IDs: ${invalid.join(', ')}`
				);
			}
		}

		return this.prisma.organisation.create({
			data: {
				name: dto.name,
				code: dto.code,
				isoFormNumber: dto.isoFormNumber,
				address: dto.address,
				isFMApprovalRequired: dto.isFMApprovalRequired ?? false,
				factoryManagerId: dto.factoryManagerId ?? null,
				vatNumber: dto.vatNumber,
				taxNumber: dto.taxNumber,
				phone: dto.phone,
				email: dto.email,
				website: dto.website,
				vatSuspensionNo: dto.vatSuspensionNo,
				customsCode: dto.customsCode,
				categories: uniqueCategoryIds.length
					? {
							create: uniqueCategoryIds.map((categoryId) => ({
								categoryId,
							})),
						}
					: undefined,
			},
			include: ORGANISATION_INCLUDE,
		});
	}

	async updateOrganisation(id: string, dto: UpdateOrganisationDto) {
		const existing = await this.prisma.organisation.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Organisation with id '${id}' not found`);
		}

		const effectiveFM =
			dto.isFMApprovalRequired ?? existing.isFMApprovalRequired;
		const effectiveFMId =
			dto.factoryManagerId !== undefined
				? dto.factoryManagerId
				: existing.factoryManagerId;
		await this.validateFactoryManager(effectiveFM, effectiveFMId);

		if (dto.code && dto.code !== existing.code) {
			const codeExists = await this.prisma.organisation.findUnique({
				where: { code: dto.code },
			});
			if (codeExists) {
				throw new BadRequestException(
					`Organisation with code '${dto.code}' already exists`
				);
			}
		}

		const uniqueCategoryIds = [
			...new Set((dto.categoryIds ?? []).filter(Boolean)),
		];

		if (uniqueCategoryIds.length) {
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
		}

		return this.prisma.$transaction(async (tx) => {
			if (dto.deletedCategoryIds?.length) {
				await tx.organisationCategory.deleteMany({
					where: {
						organisationId: id,
						categoryId: { in: dto.deletedCategoryIds },
					},
				});
			}

			if (uniqueCategoryIds.length) {
				for (const categoryId of uniqueCategoryIds) {
					await tx.organisationCategory.upsert({
						where: {
							organisationId_categoryId: {
								organisationId: id,
								categoryId,
							},
						},
						update: {},
						create: { organisationId: id, categoryId },
					});
				}
			}

			return tx.organisation.update({
				where: { id },
				data: {
					...(dto.name !== undefined && { name: dto.name }),
					...(dto.code !== undefined && { code: dto.code }),
					...(dto.isoFormNumber !== undefined && {
						isoFormNumber: dto.isoFormNumber,
					}),
					...(dto.address !== undefined && { address: dto.address }),
					...(dto.isFMApprovalRequired !== undefined && {
						isFMApprovalRequired: dto.isFMApprovalRequired,
					}),
					...(dto.factoryManagerId !== undefined && {
						factoryManagerId: dto.factoryManagerId || null,
					}),
					...(dto.vatNumber !== undefined && { vatNumber: dto.vatNumber }),
					...(dto.taxNumber !== undefined && { taxNumber: dto.taxNumber }),
					...(dto.phone !== undefined && { phone: dto.phone }),
					...(dto.email !== undefined && { email: dto.email }),
					...(dto.website !== undefined && { website: dto.website }),
					...(dto.vatSuspensionNo !== undefined && {
						vatSuspensionNo: dto.vatSuspensionNo,
					}),
					...(dto.customsCode !== undefined && {
						customsCode: dto.customsCode,
					}),
				},
				include: ORGANISATION_INCLUDE,
			});
		});
	}

	async toggleActive(id: string) {
		const existing = await this.prisma.organisation.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Organisation with id '${id}' not found`);
		}

		await this.prisma.organisation.update({
			where: { id },
			data: { isActive: !existing.isActive },
		});

		return {
			message: `Organisation ${existing.isActive ? 'deactivated' : 'activated'}`,
			isActive: !existing.isActive,
		};
	}

	async removeOrganisation(id: string) {
		const existing = await this.prisma.organisation.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Organisation with id '${id}' not found`);
		}

		await this.prisma.organisation.delete({ where: { id } });
		return { message: 'Organisation deleted successfully' };
	}

	private async validateFactoryManager(
		isFMApprovalRequired: boolean | undefined,
		factoryManagerId: string | undefined | null
	) {
		if (!isFMApprovalRequired) return;

		if (!factoryManagerId) {
			throw new BadRequestException(
				'Factory Manager is required when FM approval is enabled'
			);
		}

		const user = await this.prisma.user.findUnique({
			where: { id: factoryManagerId },
			include: { designation: true },
		});

		if (!user) {
			throw new NotFoundException(
				`User with id '${factoryManagerId}' not found`
			);
		}

		if (user.designation?.name !== DesignationNameEnum.FACTORY_MANAGER) {
			throw new BadRequestException(
				`User '${user.name}' is not a Factory Manager`
			);
		}
	}
}
