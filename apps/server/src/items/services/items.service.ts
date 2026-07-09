import {
	BadRequestException,
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { ItemStatus, type ItemType, type Prisma } from '@repo/db';
import { DesignationNameEnum, ItemTypeEnum } from '@repo/enums';
import type { ItemStats } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';
import type { CreateItemDto, UpdateItemDto } from '../dto/create-item.dto';
import type { AllItemsQueryDto, ItemsQueryDto } from '../dto/items-query.dto';

@Injectable()
export class ItemsService {
	constructor(private readonly prisma: PrismaService) {}

	async generateCode(
		type: ItemType,
		client?: Prisma.TransactionClient
	): Promise<string> {
		const db = client ?? this.prisma;
		const prefix = type === ItemTypeEnum.ITEM ? 'ITM' : 'SVC';
		const lastItem = await db.item.findFirst({
			where: { type, code: { startsWith: prefix } },
			orderBy: { code: 'desc' },
			select: { code: true },
		});
		const lastNum = lastItem
			? Number.parseInt(lastItem.code.replace(prefix, ''), 10) || 0
			: 0;
		return `${prefix}${String(lastNum + 1).padStart(4, '0')}`;
	}

	private async assertCodeAvailable(code: string, excludeId?: string) {
		const existing = await this.prisma.item.findUnique({
			where: { code },
			select: { id: true },
		});
		if (existing && existing.id !== excludeId) {
			throw new ConflictException(
				`An item / service with code '${code}' already exists`
			);
		}
	}

	async getStats(type?: ItemType): Promise<ItemStats> {
		const where: Prisma.ItemWhereInput = {};
		if (type) {
			where.type = type;
		}

		const [total, approved, pending, rejected] = await Promise.all([
			this.prisma.item.count({ where }),
			this.prisma.item.count({
				where: { ...where, status: ItemStatus.APPROVED },
			}),
			this.prisma.item.count({
				where: { ...where, status: ItemStatus.PENDING_APPROVAL },
			}),
			this.prisma.item.count({
				where: { ...where, status: ItemStatus.REJECTED },
			}),
		]);

		return { total, approved, pending, rejected };
	}

	async getAllItems(query: AllItemsQueryDto) {
		const where: Prisma.ItemWhereInput = {};
		if (query.type) {
			where.type = query.type;
		}

		if (!query.unapproved) {
			where.status = ItemStatus.APPROVED;
		}

		return this.prisma.item.findMany({
			where,
			include: {
				category: true,
				itemSites: {
					include: { site: true },
					orderBy: { createdAt: 'asc' },
				},
			},
			orderBy: { code: 'asc' },
		});
	}

	async getItems(query: ItemsQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 20)
		);
		const skip = (page - 1) * pageSize;

		const where: Prisma.ItemWhereInput = {};
		if (query.type) {
			where.type = query.type;
		}
		if (query.search) {
			where.OR = [
				{ name: { contains: query.search, mode: 'insensitive' } },
				{ code: { contains: query.search, mode: 'insensitive' } },
				{ description: { contains: query.search, mode: 'insensitive' } },
			];
		}
		if (query.categoryId) {
			where.categoryId = query.categoryId;
		}
		if (query.status) {
			where.status = query.status;
		}

		const [data, totalCount] = await Promise.all([
			this.prisma.item.findMany({
				where,
				include: {
					category: true,
					itemSites: {
						include: { site: true },
						orderBy: { createdAt: 'asc' },
					},
				},
				skip,
				take: pageSize,
				orderBy: { code: 'asc' },
			}),
			this.prisma.item.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async getItem(id: string) {
		const item = await this.prisma.item.findUnique({
			where: { id },
			include: {
				category: true,
				itemSites: { include: { site: true } },
				requestedBy: { select: { id: true, name: true } },
				actionedBy: { select: { id: true, name: true } },
			},
		});
		if (!item) {
			throw new NotFoundException(`Item / Service with id '${id}' not found`);
		}
		return item;
	}

	async createItem(dto: CreateItemDto, type: ItemType, requestedById: string) {
		const category = await this.prisma.category.findUnique({
			where: { id: dto.categoryId },
		});
		if (!category) {
			throw new BadRequestException(
				`Category with id '${dto.categoryId}' not found`
			);
		}

		if (type === ItemTypeEnum.ITEM && !dto.uom) {
			throw new BadRequestException('UOM is required for items');
		}

		const currentUser = await this.prisma.user.findUnique({
			where: { id: requestedById },
			include: {
				designation: true,
			},
		});

		if (!currentUser) {
			throw new BadRequestException(
				`You are not authorized to create this item / service`
			);
		}

		const isApproved =
			currentUser.designation?.name === DesignationNameEnum.PURCHASE_HEAD;

		let code: string;
		if (dto.code) {
			await this.assertCodeAvailable(dto.code);
			code = dto.code;
		} else {
			code = await this.generateCode(type);
		}

		await this.prisma.item.create({
			data: {
				type,
				name: dto.name,
				code: code,
				description: dto.description,
				uom: type === ItemTypeEnum.ITEM ? dto.uom : null,
				categoryId: dto.categoryId,
				hsCode: dto.hsCode,
				requestedById,
				actionedById: isApproved ? currentUser.id : null,
				status: isApproved ? ItemStatus.APPROVED : ItemStatus.PENDING_APPROVAL,
				itemSites: dto.sites?.length
					? {
							create: dto.sites.map((s) => ({ siteId: s.siteId })),
						}
					: undefined,
			},
		});
		return {
			message: `${type === ItemTypeEnum.ITEM ? 'Item' : 'Service'} created successfully`,
		};
	}

	async updateItem(id: string, dto: UpdateItemDto) {
		const existing = await this.prisma.item.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Item / Service with id '${id}' not found`);
		}

		if (dto.categoryId && dto.categoryId !== existing.categoryId) {
			const category = await this.prisma.category.findUnique({
				where: { id: dto.categoryId },
			});
			if (!category) {
				throw new BadRequestException(
					`Category with id '${dto.categoryId}' not found`
				);
			}
		}

		if (dto.code === '' || dto.code === null || dto.code === undefined) {
			// User cleared the field — regenerate a fresh code instead of leaving
			// the item without one.
			dto.code = await this.generateCode(existing.type);
		} else if (dto.code !== existing.code) {
			await this.assertCodeAvailable(dto.code, id);
		}

		await this.prisma.$transaction(async (tx) => {
			if (dto.deletedSiteIds?.length) {
				await tx.itemSite.deleteMany({
					where: {
						id: { in: dto.deletedSiteIds },
						itemId: id,
					},
				});
			}

			if (dto.sites?.length) {
				for (const site of dto.sites) {
					if (site.id) {
						await tx.itemSite.update({
							where: { id: site.id },
							data: { siteId: site.siteId },
						});
					} else {
						await tx.itemSite.create({
							data: { itemId: id, siteId: site.siteId },
						});
					}
				}
			}

			return tx.item.update({
				where: { id },
				data: {
					...(dto.name !== undefined && { name: dto.name }),
					...(dto.description !== undefined && {
						description: dto.description,
					}),
					...(dto.uom !== undefined &&
						existing.type === ItemTypeEnum.ITEM && { uom: dto.uom }),
					...(dto.categoryId !== undefined && {
						categoryId: dto.categoryId,
					}),
					...(dto.hsCode !== undefined && { hsCode: dto.hsCode }),
					...(dto.code && { code: dto.code }),
				},
			});
		});
		return {
			message: `${existing.type === ItemTypeEnum.ITEM ? 'Item' : 'Service'} updated successfully`,
		};
	}

	async approveItem(id: string, actionedById: string) {
		const existing = await this.prisma.item.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Item / Service with id '${id}' not found`);
		}
		if (existing.status !== 'PENDING_APPROVAL') {
			throw new BadRequestException(
				`${existing.type === ItemTypeEnum.ITEM ? 'Item' : 'Service'} is already ${existing.status.toLowerCase().replace('_', ' ')}`
			);
		}

		await this.prisma.item.update({
			where: { id },
			data: { status: 'APPROVED', actionedById },
		});
		return {
			message: `${existing.type === ItemTypeEnum.ITEM ? 'Item' : 'Service'} approved successfully`,
		};
	}

	async rejectItem(id: string, reason: string, actionedById: string) {
		const existing = await this.prisma.item.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Item / Service with id '${id}' not found`);
		}
		if (existing.status !== 'PENDING_APPROVAL') {
			throw new BadRequestException(
				`${existing.type === ItemTypeEnum.ITEM ? 'Item' : 'Service'} is already ${existing.status.toLowerCase().replace('_', ' ')}`
			);
		}

		await this.prisma.item.update({
			where: { id },
			data: { status: 'REJECTED', reasonForRejection: reason, actionedById },
		});
		return {
			message: `${existing.type === ItemTypeEnum.ITEM ? 'Item' : 'Service'} rejected`,
		};
	}

	async toggleActive(id: string) {
		const existing = await this.prisma.item.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Item with id '${id}' not found`);
		}

		await this.prisma.item.update({
			where: { id },
			data: { isActive: !existing.isActive },
		});

		return {
			message: `${existing.type === 'ITEM' ? 'Item' : 'Service'} ${existing.isActive ? 'deactivated' : 'activated'}`,
			isActive: !existing.isActive,
		};
	}

	async removeItem(id: string) {
		const existing = await this.prisma.item.findUnique({
			where: { id },
		});
		if (!existing) {
			throw new NotFoundException(`Item with id '${id}' not found`);
		}

		await this.prisma.item.delete({ where: { id } });
		return {
			message: `${existing.type === ItemTypeEnum.ITEM ? 'Item' : 'Service'} deleted successfully`,
		};
	}
}
