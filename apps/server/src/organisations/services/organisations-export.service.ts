import { Injectable } from '@nestjs/common';
import { ORGANISATIONS_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { OrganisationsQueryDto } from '../dto/organisations-query.dto';

@Injectable()
export class OrganisationsExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportOrganisations(
		query: OrganisationsQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.OrganisationWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.search) {
			where.OR = [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ code: { contains: query.search, mode: 'insensitive' } },
			];
		}
		if (query.categoryId) {
			where.categories = { some: { categoryId: query.categoryId } };
		}
		if (query.isFMApprovalRequired !== undefined) {
			where.isFMApprovalRequired = query.isFMApprovalRequired;
		}

		const items = await this.prisma.organisation.findMany({
			where,
			include: {
				siteLinks: { include: { site: true } },
				categories: { include: { category: true } },
			},
			orderBy: { name: 'asc' },
		});

		const rows = items.map((item) => [
			item.name,
			item.code,
			item.isoFormNumber || '',
			item.address || '',
			item.isFMApprovalRequired ? 'Required' : '',
			item?.siteLinks?.map((l) => l.site.name).join(', ') || '',
			item.categories.map((c) => c.category.name).join(', '),
		]);

		if (
			rows.length > 0 &&
			rows[0].length !== ORGANISATIONS_EXPORT_HEADERS.length
		) {
			throw new Error(
				`Row data length (${rows[0].length}) does not match header count (${ORGANISATIONS_EXPORT_HEADERS.length})`
			);
		}

		const ws = XLSX.utils.aoa_to_sheet([
			[...ORGANISATIONS_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Organisations');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'organisations-export.xlsx' };
	}
}
