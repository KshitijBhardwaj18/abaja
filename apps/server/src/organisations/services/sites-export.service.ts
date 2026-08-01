import { Injectable } from '@nestjs/common';
import { SITES_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { OrganisationSitesQueryDto } from '../dto/organisation-sites-query.dto';

@Injectable()
export class SitesExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportSites(
		query: OrganisationSitesQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.OrganisationSiteWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.organisationId) {
			where.organisations = { some: { organisationId: query.organisationId } };
		}
		if (query.search) {
			where.OR = [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ code: { contains: query.search, mode: 'insensitive' } },
			];
		}

		const items = await this.prisma.organisationSite.findMany({
			where,
			include: {
				organisations: {
					where: query.organisationId
						? { organisationId: query.organisationId }
						: undefined,
					include: { organisation: { select: { name: true } } },
				},
			},
			orderBy: { name: 'asc' },
		});

		const rows = items.map((item) => [
			item.code,
			item.name,
			item.organisations.map((o) => o.organisation.name).join(', '),
			item.isActive ? 'Active' : 'Inactive',
		]);

		const ws = XLSX.utils.aoa_to_sheet([[...SITES_EXPORT_HEADERS], ...rows]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Sites');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'sites-export.xlsx' };
	}
}
