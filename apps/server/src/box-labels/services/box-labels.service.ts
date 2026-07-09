import {
	BadRequestException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import type { Prisma } from '@repo/db';
import { PrismaService } from 'src/prisma/prisma.service';
import type { BoxLabelsQueryDto } from '../dto/box-labels-query.dto';
import type {
	CreateBoxLabelDto,
	UpdateBoxLabelDto,
} from '../dto/create-box-label.dto';

@Injectable()
export class BoxLabelsService {
	constructor(private readonly prisma: PrismaService) {}

	async getStats() {
		const [total, active, inactive] = await Promise.all([
			this.prisma.boxLabel.count(),
			this.prisma.boxLabel.count({ where: { isActive: true } }),
			this.prisma.boxLabel.count({ where: { isActive: false } }),
		]);
		return { total, active, inactive };
	}

	async getBoxLabels(query: BoxLabelsQueryDto) {
		const page = Math.max(
			1,
			Number.isFinite(query.page) ? (query.page as number) : 1
		);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? (query.limit as number) : 10)
		);
		const skip = (page - 1) * pageSize;
		const where = this.buildWhere(query);

		const [data, totalCount] = await Promise.all([
			this.prisma.boxLabel.findMany({
				where,
				skip,
				take: pageSize,
				orderBy: { createdAt: 'desc' },
			}),
			this.prisma.boxLabel.count({ where }),
		]);

		return { data, totalCount, page, limit: pageSize };
	}

	async getAllBoxLabels() {
		return this.prisma.boxLabel.findMany({
			orderBy: { createdAt: 'desc' },
		});
	}

	async getBoxLabelById(id: string) {
		const boxLabel = await this.prisma.boxLabel.findUnique({
			where: { id },
		});
		if (!boxLabel)
			throw new NotFoundException(`Box/Label with id '${id}' not found`);
		return boxLabel;
	}

	async createBoxLabel(dto: CreateBoxLabelDto) {
		const existing = await this.prisma.boxLabel.findUnique({
			where: { code: dto.code },
		});
		if (existing)
			throw new BadRequestException(
				`Box/Label with code '${dto.code}' already exists`
			);

		const categoryId = await this.resolvePackingMaterialCategoryId();

		const created = await this.prisma.boxLabel.create({
			data: { ...dto, categoryId },
		});

		return { message: 'Box/Label created successfully', id: created.id };
	}

	/**
	 * Box/labels are always filed under a category with Box Master enabled
	 * rather than a user-picked one, so the requisition form can reliably
	 * detect a packaging line and offer the box spec section.
	 */
	private async resolvePackingMaterialCategoryId(): Promise<string> {
		const category = await this.prisma.category.findFirst({
			where: { showBoxSpec: true },
			select: { id: true },
		});
		if (!category) {
			throw new BadRequestException(
				'A category with Box Master enabled must exist before box/labels can be created — enable it under Master Data → Categories first'
			);
		}
		return category.id;
	}

	async updateBoxLabel(id: string, dto: UpdateBoxLabelDto) {
		const existing = await this.prisma.boxLabel.findUnique({ where: { id } });
		if (!existing)
			throw new NotFoundException(`Box/Label with id '${id}' not found`);

		if (dto.code && dto.code !== existing.code) {
			const conflict = await this.prisma.boxLabel.findUnique({
				where: { code: dto.code },
			});
			if (conflict)
				throw new BadRequestException(
					`Box/Label with code '${dto.code}' already exists`
				);
		}

		await this.prisma.boxLabel.update({
			where: { id },
			data: dto,
		});

		return { message: 'Box/Label updated successfully' };
	}

	async toggleActive(id: string) {
		const existing = await this.prisma.boxLabel.findUnique({ where: { id } });
		if (!existing)
			throw new NotFoundException(`Box/Label with id '${id}' not found`);

		await this.prisma.boxLabel.update({
			where: { id },
			data: { isActive: !existing.isActive },
		});

		return {
			message: `Box/Label ${existing.isActive ? 'deactivated' : 'activated'}`,
			isActive: !existing.isActive,
		};
	}

	async deleteBoxLabel(id: string) {
		const existing = await this.prisma.boxLabel.findUnique({ where: { id } });
		if (!existing)
			throw new NotFoundException(`Box/Label with id '${id}' not found`);

		await this.prisma.boxLabel.delete({ where: { id } });
		return { message: 'Box/Label deleted successfully' };
	}

	private buildWhere(query: BoxLabelsQueryDto): Prisma.BoxLabelWhereInput {
		const where: Prisma.BoxLabelWhereInput = {};

		if (query.isActive !== undefined) where.isActive = query.isActive;
		if (query.ids?.length) where.id = { in: query.ids };

		if (query.search) {
			const s = query.search;
			where.OR = [
				{ code: { contains: s, mode: 'insensitive' } },
				{ refNumber: { contains: s, mode: 'insensitive' } },
				{ description: { contains: s, mode: 'insensitive' } },
				{ colour: { contains: s, mode: 'insensitive' } },
				{ board: { contains: s, mode: 'insensitive' } },
			];
		}

		return where;
	}
}
