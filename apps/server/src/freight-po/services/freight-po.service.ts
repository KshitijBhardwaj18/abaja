import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CreateFreightPoDto } from '../dto/create-freight-po.dto';

@Injectable()
export class FreightPoService {
	constructor(private readonly prisma: PrismaService) {}

	async getFreightPos(freightRequestId: string) {
		const [pos, cargoItems] = await Promise.all([
			this.prisma.freightPurchaseOrder.findMany({
				where: { freightRequestId },
				include: {
					freightSupplier: {
						include: { supplier: { select: { id: true, name: true } } },
					},
					items: {
						include: {
							freightRequestItem: {
								select: {
									id: true,
									description: true,
									quantity: true,
									uom: true,
								},
							},
						},
					},
				},
				orderBy: { createdAt: 'desc' },
			}),
			this.prisma.freightRequestItem.findMany({
				where: { freightRequestId },
				select: {
					id: true,
					description: true,
					quantity: true,
					uom: true,
					freightPurchaseOrderItems: {
						select: { freightPurchaseOrderId: true },
					},
				},
			}),
		]);

		return {
			pos,
			cargoItems: cargoItems.map((item) => ({
				id: item.id,
				description: item.description,
				quantity: item.quantity,
				uom: item.uom,
				assignedPoId:
					item.freightPurchaseOrderItems?.freightPurchaseOrderId ?? null,
			})),
		};
	}

	async createFreightPo(freightRequestId: string, dto: CreateFreightPoDto) {
		const freightRequest = await this.prisma.freightRequest.findUnique({
			where: { id: freightRequestId },
			select: {
				id: true,
				awardedSupplierId: true,
				awardedSupplier: {
					select: { id: true },
				},
			},
		});

		if (!freightRequest) {
			throw new NotFoundException('Freight request not found');
		}

		if (!freightRequest.awardedSupplierId || !freightRequest.awardedSupplier) {
			throw new BadRequestException(
				'No awarded supplier on this freight request'
			);
		}

		const freightSupplierId = freightRequest.awardedSupplier.id;

		const existingItems = await this.prisma.freightPurchaseOrderItem.findMany({
			where: { freightRequestItemId: { in: dto.itemIds } },
			select: { freightRequestItemId: true },
		});

		if (existingItems.length > 0) {
			throw new BadRequestException(
				'One or more cargo items are already assigned to a PO'
			);
		}

		const validItems = await this.prisma.freightRequestItem.findMany({
			where: { id: { in: dto.itemIds }, freightRequestId },
			select: { id: true },
		});

		if (validItems.length !== dto.itemIds.length) {
			throw new BadRequestException(
				'One or more cargo items do not belong to this freight request'
			);
		}

		const poNumber = await this.generatePoNumber();

		return this.prisma.freightPurchaseOrder.create({
			data: {
				poNumber,
				freightRequestId,
				freightSupplierId,
				items: {
					create: dto.itemIds.map((freightRequestItemId) => ({
						freightRequestItemId,
					})),
				},
			},
			include: {
				freightSupplier: {
					include: { supplier: { select: { id: true, name: true } } },
				},
				items: {
					include: {
						freightRequestItem: {
							select: {
								id: true,
								description: true,
								quantity: true,
								uom: true,
							},
						},
					},
				},
			},
		});
	}

	async getFreightPoById(id: string) {
		const po = await this.prisma.freightPurchaseOrder.findUnique({
			where: { id },
			include: {
				freightSupplier: {
					include: { supplier: { select: { id: true, name: true } } },
				},
				items: {
					include: {
						freightRequestItem: {
							select: {
								id: true,
								description: true,
								quantity: true,
								uom: true,
							},
						},
					},
				},
			},
		});

		if (!po) {
			throw new NotFoundException('Freight purchase order not found');
		}

		return po;
	}

	private async generatePoNumber(): Promise<string> {
		const year = new Date().getFullYear().toString().slice(-2);
		const prefix = `FPO-${year}-`;

		const lastPo = await this.prisma.freightPurchaseOrder.findFirst({
			where: { poNumber: { startsWith: prefix } },
			orderBy: { poNumber: 'desc' },
			select: { poNumber: true },
		});

		let seq = 1;
		if (lastPo) {
			const lastSeq = Number.parseInt(lastPo.poNumber.split('-')[2], 10);
			if (!Number.isNaN(lastSeq)) {
				seq = lastSeq + 1;
			}
		}

		return `${prefix}${String(seq).padStart(4, '0')}`;
	}
}
