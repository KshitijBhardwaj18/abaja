import { Injectable } from '@nestjs/common';
import { SUPPLIERS_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { SuppliersQueryDto } from '../dto/suppliers-query.dto';

@Injectable()
export class SuppliersExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportSuppliers(
		query: SuppliersQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.SupplierWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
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
		if (query.country) {
			where.country = query.country;
		}
		if (query.categoryId) {
			where.categories = { some: { categoryId: query.categoryId } };
		}

		const items = await this.prisma.supplier.findMany({
			where,
			include: {
				categories: { include: { category: true } },
			},
			orderBy: { name: 'asc' },
		});

		const rows = items.map((item) => {
			const record: Record<(typeof SUPPLIERS_EXPORT_HEADERS)[number], string> =
				{
					Supplier: item.name,
					Code: item.code,
					Email: item.email,
					Types: item.types.join(', '),
					Country: item.country || '',
					Categories: item.categories.map((c) => c.category.name).join(', '),
					'Onboarding Status': item.onboardingStatus,
				};
			return SUPPLIERS_EXPORT_HEADERS.map((header) => record[header]);
		});

		const ws = XLSX.utils.aoa_to_sheet([
			[...SUPPLIERS_EXPORT_HEADERS],
			...rows,
		]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Suppliers');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'suppliers-export.xlsx' };
	}
}
