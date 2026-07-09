import { Injectable } from '@nestjs/common';
import { SHIPMENT_EXPORT_HEADERS } from '@repo/constants';
import type { Prisma } from '@repo/db';
import { formatDate } from '@repo/utils';
import { PrismaService } from 'src/prisma/prisma.service';
import * as XLSX from 'xlsx';
import type { ShipmentsQueryDto } from '../dto/shipments-query.dto';

@Injectable()
export class ShipmentsExportService {
	constructor(private readonly prisma: PrismaService) {}

	async exportShipments(
		query: ShipmentsQueryDto
	): Promise<{ buffer: Buffer; filename: string }> {
		const where: Prisma.FreightRequestWhereInput = {};
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.search) {
			where.requestNumber = {
				contains: query.search,
				mode: 'insensitive',
			};
		}
		if (query.status) {
			where.status = query.status as Prisma.EnumFreightRequestStatusFilter;
		}
		if (query.modeOfTransport) {
			where.modeOfTransport =
				query.modeOfTransport as Prisma.EnumModeOfTransportFilter;
		}

		const items = await this.prisma.freightRequest.findMany({
			where,
			orderBy: { createdAt: 'desc' },
			include: {
				purchaseOrder: { select: { poNumber: true } },
			},
		});

		const rows = items.map((item) => [
			item.requestNumber,
			item.purchaseOrder.poNumber,
			item.modeOfTransport,
			item.status,
			item.pol ?? '',
			item.pod ?? '',
			formatDate(item.cargoReadyDate) ?? '',
			formatDate(item.needByDate) ?? '',
		]);

		const ws = XLSX.utils.aoa_to_sheet([[...SHIPMENT_EXPORT_HEADERS], ...rows]);
		const wb = XLSX.utils.book_new();
		XLSX.utils.book_append_sheet(wb, ws, 'Shipments');

		const buffer = Buffer.from(
			XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' })
		);

		return { buffer, filename: 'shipments-export.xlsx' };
	}
}
