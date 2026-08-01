import {
	BadRequestException,
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import {
	type FreightRequestStatus,
	type ModeOfTransport,
	type Prisma,
	Prisma as PrismaNamespace,
} from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type {
	CreateShipmentDto,
	UpdateShipmentDto,
} from '../dto/create-shipment.dto';
import type { ShipmentsQueryDto } from '../dto/shipments-query.dto';
import { buildShipmentAccessWhere } from '../utils/shipment-access-where';
import { ShipmentsAuditService } from './shipments-audit.service';

@Injectable()
export class ShipmentsService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditService: ShipmentsAuditService
	) {}

	private readonly includeRelations = {
		purchaseOrder: {
			select: { id: true, poNumber: true, requisitionId: true },
		},
		containerType: { select: { id: true, name: true } },
		deliveryOrganisation: { select: { id: true, name: true, address: true } },
	} satisfies Prisma.FreightRequestInclude;

	async getShipments(query: ShipmentsQueryDto, userId: string) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		// Access scoping already uses OR internally (default handler OR
		// per-line handler) - keeping it in its own AND branch means the
		// search filter's own OR below can never accidentally overwrite it.
		const accessWhere = await buildShipmentAccessWhere(this.prisma, userId);
		const where: Prisma.FreightRequestWhereInput = { AND: [accessWhere] };
		if (query.ids?.length) {
			where.id = { in: query.ids };
		}
		if (query.search) {
			(where.AND as Prisma.FreightRequestWhereInput[]).push({
				OR: [
					{
						requestNumber: {
							contains: query.search,
							mode: 'insensitive',
						},
					},
					{
						purchaseOrder: {
							poNumber: {
								contains: query.search,
								mode: 'insensitive',
							},
						},
					},
				],
			});
		}
		if (query.status?.length) {
			where.status = { in: query.status as FreightRequestStatus[] };
		}
		if (query.modeOfTransport?.length) {
			where.modeOfTransport = {
				in: query.modeOfTransport as ModeOfTransport[],
			};
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.freightRequest.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { createdAt: 'desc' },
				include: this.includeRelations,
			}),
			this.prisma.freightRequest.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async getShipmentSummary(id: string, userId: string) {
		await this.verifyCanAccessShipment(id, userId);

		const shipment = await this.prisma.freightRequest.findUnique({
			where: { id },
			select: {
				id: true,
				requestNumber: true,
				status: true,
				modeOfTransport: true,
				awardedSupplierId: true,
				awardedSupplier: {
					select: {
						id: true,
						supplier: { select: { id: true, name: true } },
					},
				},
				pol: true,
				pod: true,
				originCity: true,
				destinationCity: true,
				needByDate: true,
				commodity: true,
				cargoReadyDate: true,
				deliveryOrganisation: {
					select: { name: true },
				},
				purchaseOrder: {
					select: { id: true, poNumber: true },
				},
				freightPurchaseOrders: {
					select: { id: true, poNumber: true },
				},
				requisition: {
					select: { id: true, requisitionNumber: true },
				},
				freightRequestSuppliers: {
					select: { incoterm: true },
					where: { incoterm: { not: null } },
				},
			},
		});
		if (!shipment) {
			throw new NotFoundException(`Freight request with id '${id}' not found`);
		}

		const incoterms = [
			...new Set(
				shipment.freightRequestSuppliers.map((s) => s.incoterm).filter(Boolean)
			),
		].join(', ');

		return {
			...shipment,
			commodity: shipment.commodity,
			cargoReadyDate: shipment.cargoReadyDate,
			deliveryOrganisation: shipment.deliveryOrganisation?.name ?? null,
			hasFreightPo: shipment.freightPurchaseOrders.length > 0,
			incoterms: incoterms || null,
		};
	}

	async getShipmentById(id: string, userId: string) {
		await this.verifyCanAccessShipment(id, userId);

		const shipment = await this.prisma.freightRequest.findUnique({
			where: { id },
			include: {
				purchaseOrder: {
					select: {
						id: true,
						poNumber: true,
						requisitionId: true,
						requisitionNumber: true,
					},
				},
				requisition: {
					select: { id: true, requisitionNumber: true },
				},
				containerType: { select: { id: true, name: true } },
				deliveryOrganisation: {
					select: { id: true, name: true, code: true, address: true },
				},
				cargoItems: {
					include: {
						poLineItem: {
							select: {
								id: true,
								productName: true,
								hsCode: true,
								quantity: true,
								srNo: true,
								requisitionLine: {
									select: { uom: true },
								},
							},
						},
					},
				},
			},
		});
		if (!shipment) {
			throw new NotFoundException(`Freight request with id '${id}' not found`);
		}
		return shipment;
	}

	// Distinguishes "doesn't exist" (NotFound) from "exists but you're not
	// the default/assigned handler for it" (Forbidden) - same split the
	// requisition read side uses in verifyCanOpen.
	private async verifyCanAccessShipment(id: string, userId: string) {
		const accessWhere = await buildShipmentAccessWhere(this.prisma, userId);
		const exists = await this.prisma.freightRequest.findUnique({
			where: { id },
			select: { id: true },
		});
		if (!exists) {
			throw new NotFoundException(`Freight request with id '${id}' not found`);
		}
		const accessible = await this.prisma.freightRequest.findFirst({
			where: { AND: [{ id }, accessWhere] },
			select: { id: true },
		});
		if (!accessible) {
			throw new ForbiddenException('You do not have access to this shipment');
		}
	}

	private buildCargoCreateData(
		freightRequestId: string,
		items: CreateShipmentDto['cargoItems']
	) {
		return (items ?? []).map((item) => {
			const l = item.lengthCm
				? new PrismaNamespace.Decimal(item.lengthCm)
				: null;
			const b = item.breadthCm
				? new PrismaNamespace.Decimal(item.breadthCm)
				: null;
			const h = item.heightCm
				? new PrismaNamespace.Decimal(item.heightCm)
				: null;

			let volumeCbm: PrismaNamespace.Decimal | null = null;
			let volumeWeightKg: PrismaNamespace.Decimal | null = null;

			if (l && b && h) {
				const lbh = l.mul(b).mul(h);
				volumeCbm = lbh.div(1_000_000);
				volumeWeightKg = lbh.div(5000);
			}

			return {
				freightRequestId,
				poLineItemId: item.poLineItemId,
				description: item.description,
				quantity: new PrismaNamespace.Decimal(item.quantity),
				uom: item.uom ?? null,
				packages: item.packages ?? null,
				packageType: item.packageType ?? null,
				lengthCm: l,
				breadthCm: b,
				heightCm: h,
				grossWeightKg: item.grossWeightKg
					? new PrismaNamespace.Decimal(item.grossWeightKg)
					: null,
				netWeightKg: item.netWeightKg
					? new PrismaNamespace.Decimal(item.netWeightKg)
					: null,
				volumeCbm,
				volumeWeightKg,
			};
		});
	}

	private buildCargoUpdateData(
		item: NonNullable<CreateShipmentDto['cargoItems']>[number]
	) {
		const l = item.lengthCm ? new PrismaNamespace.Decimal(item.lengthCm) : null;
		const b = item.breadthCm
			? new PrismaNamespace.Decimal(item.breadthCm)
			: null;
		const h = item.heightCm ? new PrismaNamespace.Decimal(item.heightCm) : null;

		let volumeCbm: PrismaNamespace.Decimal | null = null;
		let volumeWeightKg: PrismaNamespace.Decimal | null = null;

		if (l && b && h) {
			const lbh = l.mul(b).mul(h);
			volumeCbm = lbh.div(1_000_000);
			volumeWeightKg = lbh.div(5000);
		}

		return {
			description: item.description,
			quantity: new PrismaNamespace.Decimal(item.quantity),
			uom: item.uom ?? null,
			packages: item.packages ?? null,
			packageType: item.packageType ?? null,
			lengthCm: l,
			breadthCm: b,
			heightCm: h,
			grossWeightKg: item.grossWeightKg
				? new PrismaNamespace.Decimal(item.grossWeightKg)
				: null,
			netWeightKg: item.netWeightKg
				? new PrismaNamespace.Decimal(item.netWeightKg)
				: null,
			volumeCbm,
			volumeWeightKg,
		};
	}

	async createShipment(dto: CreateShipmentDto, actorId: string) {
		const po = await this.prisma.purchaseOrder.findUnique({
			where: { id: dto.purchaseOrderId },
			select: { id: true, requisitionId: true },
		});
		if (!po) {
			throw new NotFoundException(
				`Purchase order with id '${dto.purchaseOrderId}' not found`
			);
		}

		if (dto.containerTypeId) {
			const ct = await this.prisma.containerType.findUnique({
				where: { id: dto.containerTypeId },
			});
			if (!ct) {
				throw new NotFoundException(
					`Container type with id '${dto.containerTypeId}' not found`
				);
			}
		}

		if (dto.deliveryOrganisationId) {
			const org = await this.prisma.organisation.findUnique({
				where: { id: dto.deliveryOrganisationId },
			});
			if (!org) {
				throw new NotFoundException(
					`Organisation with id '${dto.deliveryOrganisationId}' not found`
				);
			}
		}

		const requestNumber = await this.generateRequestNumber();

		try {
			const result = await this.prisma.$transaction(async (tx) => {
				const shipment = await tx.freightRequest.create({
					data: {
						requestNumber,
						purchaseOrderId: dto.purchaseOrderId,
						requisitionId: po.requisitionId,
						modeOfTransport: dto.modeOfTransport,
						containerTypeId: dto.containerTypeId ?? null,
						loadType: dto.loadType ?? null,
						serviceLevel: dto.serviceLevel ?? null,
						commodity: dto.commodity ?? null,
						pol: dto.pol ?? null,
						pod: dto.pod ?? null,
						originCity: dto.originCity ?? null,
						destinationCity: dto.destinationCity ?? null,
						borderCrossing: dto.borderCrossing ?? null,
						cargoReadyDate: dto.cargoReadyDate
							? new Date(dto.cargoReadyDate)
							: null,
						needByDate: dto.needByDate ? new Date(dto.needByDate) : null,
						quoteDeadline: dto.quoteDeadline
							? new Date(dto.quoteDeadline)
							: null,
						pickupAddress: dto.pickupAddress ?? null,
						deliveryOrganisationId: dto.deliveryOrganisationId ?? null,
						deliveryAddress: dto.deliveryAddress ?? null,
						specialRequirements: dto.specialRequirements ?? [],
					},
					select: { id: true, requestNumber: true },
				});

				if (dto.cargoItems?.length) {
					const cargoData = this.buildCargoCreateData(
						shipment.id,
						dto.cargoItems
					);
					await tx.freightRequestItem.createMany({ data: cargoData });
				}

				return shipment;
			});

			const snapshot = await this.auditService.findSnapshot(result.id);
			if (snapshot) {
				this.auditService.emitCreated({
					freightRequestId: result.id,
					actorId,
					requestNumber: result.requestNumber,
					snapshot,
				});
			}

			return {
				message: 'Freight request created successfully',
				id: result.id,
				requestNumber: result.requestNumber,
			};
		} catch (error: unknown) {
			if (
				error &&
				typeof error === 'object' &&
				'code' in error &&
				error.code === 'P2002'
			) {
				throw new BadRequestException(
					'A freight request already exists for this purchase order'
				);
			}
			throw error;
		}
	}

	async updateShipment(id: string, dto: UpdateShipmentDto, actorId: string) {
		const before = await this.auditService.findSnapshot(id);
		if (!before) {
			throw new NotFoundException(`Freight request with id '${id}' not found`);
		}

		if (dto.containerTypeId) {
			const ct = await this.prisma.containerType.findUnique({
				where: { id: dto.containerTypeId },
			});
			if (!ct) {
				throw new NotFoundException(
					`Container type with id '${dto.containerTypeId}' not found`
				);
			}
		}

		if (dto.deliveryOrganisationId) {
			const org = await this.prisma.organisation.findUnique({
				where: { id: dto.deliveryOrganisationId },
			});
			if (!org) {
				throw new NotFoundException(
					`Organisation with id '${dto.deliveryOrganisationId}' not found`
				);
			}
		}

		const data: Prisma.FreightRequestUpdateInput = {};
		if (dto.modeOfTransport !== undefined)
			data.modeOfTransport = dto.modeOfTransport;
		if (dto.containerTypeId !== undefined)
			data.containerType = dto.containerTypeId
				? { connect: { id: dto.containerTypeId } }
				: { disconnect: true };
		if (dto.loadType !== undefined) data.loadType = dto.loadType;
		if (dto.serviceLevel !== undefined) data.serviceLevel = dto.serviceLevel;
		if (dto.commodity !== undefined) data.commodity = dto.commodity;
		if (dto.pol !== undefined) data.pol = dto.pol;
		if (dto.pod !== undefined) data.pod = dto.pod;
		if (dto.originCity !== undefined) data.originCity = dto.originCity;
		if (dto.destinationCity !== undefined)
			data.destinationCity = dto.destinationCity;
		if (dto.borderCrossing !== undefined)
			data.borderCrossing = dto.borderCrossing;
		if (dto.cargoReadyDate !== undefined)
			data.cargoReadyDate = dto.cargoReadyDate
				? new Date(dto.cargoReadyDate)
				: null;
		if (dto.needByDate !== undefined)
			data.needByDate = dto.needByDate ? new Date(dto.needByDate) : null;
		if (dto.quoteDeadline !== undefined)
			data.quoteDeadline = dto.quoteDeadline
				? new Date(dto.quoteDeadline)
				: null;
		if (dto.pickupAddress !== undefined) data.pickupAddress = dto.pickupAddress;
		if (dto.deliveryOrganisationId !== undefined)
			data.deliveryOrganisation = dto.deliveryOrganisationId
				? { connect: { id: dto.deliveryOrganisationId } }
				: { disconnect: true };
		if (dto.deliveryAddress !== undefined)
			data.deliveryAddress = dto.deliveryAddress;
		if (dto.specialRequirements !== undefined)
			data.specialRequirements = dto.specialRequirements;

		await this.prisma.$transaction(async (tx) => {
			await tx.freightRequest.update({ where: { id }, data });

			if (dto.cargoItems !== undefined) {
				for (const item of dto.cargoItems) {
					if (!item.id) continue;
					const itemData = this.buildCargoUpdateData(item);
					await tx.freightRequestItem.update({
						where: { id: item.id },
						data: itemData,
					});
				}
			}
		});

		const after = await this.auditService.findSnapshot(id);
		if (after) {
			this.auditService.emitUpdated({
				freightRequestId: id,
				actorId,
				before,
				after,
			});
		}

		return { message: 'Freight request updated successfully' };
	}

	async deleteShipment(id: string, actorId: string) {
		const snapshot = await this.auditService.findSnapshot(id);
		if (!snapshot) {
			throw new NotFoundException(`Freight request with id '${id}' not found`);
		}

		this.auditService.emitDeleted({
			freightRequestId: id,
			actorId,
			snapshot,
		});

		await this.prisma.freightRequest.delete({ where: { id } });
		return { message: 'Freight request deleted successfully' };
	}

	private async generateRequestNumber(): Promise<string> {
		const yy = String(new Date().getFullYear()).slice(-2);
		const prefix = `FRFQ-${yy}-`;

		const last = await this.prisma.freightRequest.findFirst({
			where: { requestNumber: { startsWith: prefix } },
			orderBy: { requestNumber: 'desc' },
			select: { requestNumber: true },
		});

		let seq = 1;
		if (last) {
			const lastSeq = Number.parseInt(
				last.requestNumber.slice(prefix.length),
				10
			);
			if (!Number.isNaN(lastSeq)) seq = lastSeq + 1;
		}

		return `${prefix}${String(seq).padStart(4, '0')}`;
	}
}
