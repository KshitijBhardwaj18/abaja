import { Injectable } from '@nestjs/common';
import { CONTAINER_TYPE_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { ContainerTypesQueryDto } from '../dto/container-types-query.dto';

@Injectable()
export class ContainerTypesExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportContainerTypes(
		query: ContainerTypesQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.ContainerTypeWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.search) {
			where.OR = [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{
					description: {
						contains: query.search,
						mode: 'insensitive',
					},
				},
			];
		}

		const items = await this.prisma.containerType.findMany({
			where,
			orderBy: { name: 'asc' },
		});

		const rows = items.map((item) => [
			item.name,
			item.description ?? '',
			item.isActive ? 'Active' : 'Inactive',
		]);

		const ws = XLSX.utils.aoa_to_sheet([
			[...CONTAINER_TYPE_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Container Types');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'container-types-export.xlsx' };
	}
}
