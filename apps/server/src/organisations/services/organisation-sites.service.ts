import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type {
	CreateOrganisationSiteDto,
	UpdateOrganisationSiteDto,
} from '../dto/create-organisation-site.dto';
import type { OrganisationSitesQueryDto } from '../dto/organisation-sites-query.dto';

const SITE_INCLUDE = {
	organisation: { select: { id: true, name: true, code: true } },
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

	async getSites(query: OrganisationSitesQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 20)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.OrganisationSiteWhereInput = {};
		if (query.organisationId) {
			where.organisationId = query.organisationId;
		}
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
		await this.ensureOrganisationExists(dto.organisationId);

		for (let attempt = 0; attempt < 3; attempt++) {
			const code = await this.generateUniqueCode(dto.organisationId, dto.name);
			try {
				await this.prisma.organisationSite.create({
					data: {
						organisationId: dto.organisationId,
						name: dto.name,
						code,
						isActive: dto.isActive ?? true,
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

		await this.prisma.organisationSite.update({
			where: { id: siteId },
			data: {
				...(dto.name !== undefined && { name: dto.name }),
				...(dto.isActive !== undefined && { isActive: dto.isActive }),
			},
		});
		return { message: 'Site updated successfully' };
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

	generateCodeFromName(orgCode: string, name: string): string {
		const words = name.trim().split(/\s+/);
		const nameCode = words.map((word) => word.charAt(0).toUpperCase()).join('');
		return `${orgCode}-${nameCode || 'S'}`;
	}

	async generateUniqueCode(
		organisationId: string,
		name: string
	): Promise<string> {
		const org = await this.prisma.organisation.findUnique({
			where: { id: organisationId },
			select: { code: true },
		});
		const orgCode = org?.code ?? '';
		const baseCode = this.generateCodeFromName(orgCode, name);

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

	private async ensureOrganisationExists(organisationId: string) {
		const org = await this.prisma.organisation.findUnique({
			where: { id: organisationId },
		});
		if (!org) {
			throw new NotFoundException(
				`Organisation with id '${organisationId}' not found`
			);
		}
	}
}
