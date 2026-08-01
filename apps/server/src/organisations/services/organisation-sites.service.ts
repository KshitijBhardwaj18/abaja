import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { DesignationNameEnum } from '@repo/enums';
import { PrismaService } from 'src/prisma/prisma.service';
import type {
	CreateOrganisationSiteDto,
	UpdateOrganisationSiteDto,
} from '../dto/create-organisation-site.dto';
import type { OrganisationSitesQueryDto } from '../dto/organisation-sites-query.dto';

const SITE_INCLUDE = {
	organisations: {
		include: {
			organisation: { select: { id: true, name: true, code: true } },
		},
	},
} satisfies Prisma.OrganisationSiteInclude;

@Injectable()
export class OrganisationSitesService {
	constructor(private readonly prisma: PrismaService) {}

	async getSiteById(siteId: string) {
		const site = await this.prisma.organisationSite.findUnique({
			where: { id: siteId },
			include: SITE_INCLUDE,
		});
		if (!site) {
			throw new NotFoundException(`Site with id '${siteId}' not found`);
		}
		return site;
	}

	async getAllSites() {
		return this.prisma.organisationSite.findMany({
			orderBy: [{ name: 'asc' }, { createdAt: 'asc' }],
		});
	}

	async getSites(query: OrganisationSitesQueryDto, userId: string) {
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

		const andConditions: Prisma.OrganisationSiteWhereInput[] = [];

		if (user.designation?.name === DesignationNameEnum.REQUESTER) {
			andConditions.push({
				organisations: {
					some: {
						organisation: { userOrganisations: { some: { userId } } },
					},
				},
			});
		}

		if (user.designation?.name === DesignationNameEnum.FACTORY_MANAGER) {
			andConditions.push({
				organisations: {
					some: { organisation: { factoryManagerId: userId } },
				},
			});
		}

		if (query.organisationId) {
			andConditions.push({
				organisations: { some: { organisationId: query.organisationId } },
			});
		}

		const where: Prisma.OrganisationSiteWhereInput = andConditions.length
			? { AND: andConditions }
			: {};

		if (query.search) {
			where.OR = [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ code: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.organisationSite.findMany({
				where,
				include: SITE_INCLUDE,
				skip,
				take: pageSize,
				orderBy: [{ createdAt: 'asc' }],
			}),
			this.prisma.organisationSite.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async createSite(dto: CreateOrganisationSiteDto) {
		const organisationIds = [...new Set(dto.organisationIds)];
		await this.ensureOrganisationsExist(organisationIds);

		const linkData = organisationIds.map((organisationId) => ({
			organisationId,
		}));

		if (dto.code) {
			await this.assertCodeAvailable(dto.code);
			await this.prisma.organisationSite.create({
				data: {
					name: dto.name,
					code: dto.code,
					isActive: dto.isActive ?? true,
					organisations: { create: linkData },
				},
			});
			return { message: 'Site created successfully' };
		}

		for (let attempt = 0; attempt < 3; attempt++) {
			const code = await this.generateUniqueCode(dto.name);
			try {
				await this.prisma.organisationSite.create({
					data: {
						name: dto.name,
						code,
						isActive: dto.isActive ?? true,
						organisations: { create: linkData },
					},
				});
				return { message: 'Site created successfully' };
			} catch (error) {
				if (attempt === 2) throw error;
			}
		}
		throw new BadRequestException('Failed to generate a unique site code');
	}

	async updateSite(siteId: string, dto: UpdateOrganisationSiteDto) {
		const site = await this.prisma.organisationSite.findUnique({
			where: { id: siteId },
		});
		if (!site) {
			throw new NotFoundException(`Site with id '${siteId}' not found`);
		}

		let code: string | undefined;
		if (dto.code === '' || dto.code === null) {
			// User cleared the field — regenerate a fresh code instead of leaving
			// the site without one.
			code = await this.generateUniqueCode(dto.name ?? site.name);
		} else if (dto.code && dto.code !== site.code) {
			await this.assertCodeAvailable(dto.code, siteId);
			code = dto.code;
		}

		const organisationIds = dto.organisationIds
			? [...new Set(dto.organisationIds)]
			: undefined;
		if (organisationIds) {
			await this.ensureOrganisationsExist(organisationIds);
		}

		await this.prisma.$transaction(async (tx) => {
			await tx.organisationSite.update({
				where: { id: siteId },
				data: {
					...(dto.name !== undefined && { name: dto.name }),
					...(dto.isActive !== undefined && { isActive: dto.isActive }),
					...(code !== undefined && { code }),
				},
			});

			if (organisationIds) {
				await tx.siteOrganisation.deleteMany({ where: { siteId } });
				await tx.siteOrganisation.createMany({
					data: organisationIds.map((organisationId) => ({
						siteId,
						organisationId,
					})),
				});
			}
		});
		return { message: 'Site updated successfully' };
	}

	private async assertCodeAvailable(code: string, excludeId?: string) {
		const existing = await this.prisma.organisationSite.findUnique({
			where: { code },
			select: { id: true },
		});
		if (existing && existing.id !== excludeId) {
			throw new BadRequestException(
				`A site with code '${code}' already exists`
			);
		}
	}

	async toggleActive(siteId: string) {
		const site = await this.prisma.organisationSite.findUnique({
			where: { id: siteId },
		});
		if (!site) {
			throw new NotFoundException(`Site with id '${siteId}' not found`);
		}

		await this.prisma.organisationSite.update({
			where: { id: siteId },
			data: { isActive: !site.isActive },
		});

		return {
			message: `Site ${site.isActive ? 'deactivated' : 'activated'}`,
			isActive: !site.isActive,
		};
	}

	async removeSite(siteId: string) {
		const site = await this.prisma.organisationSite.findUnique({
			where: { id: siteId },
		});
		if (!site) {
			throw new NotFoundException(`Site with id '${siteId}' not found`);
		}

		await this.prisma.organisationSite.delete({ where: { id: siteId } });
		return { message: 'Site deleted successfully' };
	}

	generateCodeFromName(name: string): string {
		const words = name.trim().split(/\s+/);
		const nameCode = words.map((word) => word.charAt(0).toUpperCase()).join('');
		return nameCode || 'SITE';
	}

	async generateUniqueCode(name: string): Promise<string> {
		const baseCode = this.generateCodeFromName(name);

		const existing = await this.prisma.organisationSite.findUnique({
			where: { code: baseCode },
		});

		if (!existing) {
			return baseCode;
		}

		let suffix = 1;
		while (true) {
			const candidateCode = `${baseCode}${suffix}`;
			const found = await this.prisma.organisationSite.findUnique({
				where: { code: candidateCode },
			});
			if (!found) {
				return candidateCode;
			}
			suffix++;
		}
	}

	private async ensureOrganisationsExist(organisationIds: string[]) {
		const uniqueIds = [...new Set(organisationIds)];
		const orgs = await this.prisma.organisation.findMany({
			where: { id: { in: uniqueIds } },
			select: { id: true },
		});
		const foundIds = new Set(orgs.map((o) => o.id));
		const invalid = uniqueIds.filter((id) => !foundIds.has(id));
		if (invalid.length) {
			throw new NotFoundException(
				`Organisation(s) not found: ${invalid.join(', ')}`
			);
		}
	}
}
