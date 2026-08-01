import { Injectable } from '@nestjs/common';
import { REQUISITIONS_EXPORT_HEADERS } from '@repo/constants';
import type { RequisitionStatusEnum } from '@repo/enums';
import { getRequisitionStatusLabel } from '@repo/utils';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import { RequisitionsQueryDto } from '../dto/requisitions-query.dto';
import { buildRequisitionAccessWhere } from '../utils/requisition-access-where';

@Injectable()
export class RequisitionsExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportRequisitions(
		query: RequisitionsQueryDto,
		userId: string
	): Promise<{ buffer: Buffer; filename: string }> {
		const where = await buildRequisitionAccessWhere(this.prisma, userId);

		if (query.ids?.length) {
			where.id = { in: query.ids };
		}

		if (query.status?.length) {
			where.status = { in: query.status };
		}

		if (query.search) {
			where.OR = [
				{ requisitionNumber: { contains: query.search, mode: 'insensitive' } },
				{
					requestedBy: {
						name: { contains: query.search, mode: 'insensitive' },
					},
				},
				{
					lines: {
						some: {
							category: {
								name: { contains: query.search, mode: 'insensitive' },
							},
						},
					},
				},
			];
		}

		const items = await this.prisma.requisition.findMany({
			where,
			include: {
				lines: {
					select: {
						category: { select: { name: true } },
					},
				},
				requestedBy: { select: { name: true } },
				organisation: { select: { code: true } },
			},
			orderBy: { createdAt: 'desc' },
		});

		const rows = items.map((item) => {
			const categories = Array.from(
				new Set(
					item.lines
						.map((line) => line.category?.name)
						.filter((name): name is string => Boolean(name))
				)
			);
			return [
				item.requisitionNumber,
				item.organisation?.code ?? '',
				categories.join(', '),
				item.requestedBy?.name ?? '',
				item.createdAt.toISOString().slice(0, 10),
				getRequisitionStatusLabel(item.status as RequisitionStatusEnum),
			];
		});

		if (
			rows.length > 0 &&
			rows[0].length !== REQUISITIONS_EXPORT_HEADERS.length
		) {
			throw new Error(
				`Row data length (${rows[0].length}) does not match header count (${REQUISITIONS_EXPORT_HEADERS.length})`
			);
		}

		const ws = XLSX.utils.aoa_to_sheet([
			[...REQUISITIONS_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Requests');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'requests-export.xlsx' };
	}
}
