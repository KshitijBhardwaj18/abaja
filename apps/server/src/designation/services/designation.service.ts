import {
	ConflictException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import {
	CreateDesignationDto,
	DesignationsQueryDto,
	UpdateDesignationDto,
} from '../dto';

@Injectable()
export class DesignationService {
	constructor(private readonly prisma: PrismaService) {}

	async getAllDesignations() {
		return this.prisma.designation.findMany({
			orderBy: {
				level: 'asc',
			},
		});
	}

	async getDesignations(query: DesignationsQueryDto) {
		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		const [designations, totalCount] = await Promise.all([
			this.prisma.designation.findMany({
				skip,
				take: pageSize,
				include: {
					_count: { select: { users: true } },
				},
				orderBy: { level: 'asc' },
			}),
			this.prisma.designation.count(),
		]);

		return { data: designations, totalCount, page, limit: pageSize };
	}

	async createDesignation(createDesignationDto: CreateDesignationDto) {
		const sameLabelDesignation = await this.prisma.designation.findFirst({
			where: {
				name: {
					equals: createDesignationDto.name,
					mode: 'insensitive',
				},
			},
		});

		if (sameLabelDesignation) {
			throw new ConflictException('Designation with this name already exists');
		}
		const newDesignation = await this.prisma.designation.create({
			data: {
				...createDesignationDto,
			},
		});

		return newDesignation;
	}

	async updateDesignation(
		designationId: string,
		updateDesignationDto: UpdateDesignationDto
	) {
		const designation = await this.prisma.designation.findUnique({
			where: { id: designationId },
		});
		if (!designation) {
			throw new NotFoundException('Designation not found');
		}

		const existingDesignation = await this.prisma.designation.findFirst({
			where: {
				name: updateDesignationDto.name,
				id: {
					not: designationId,
				},
			},
		});
		if (existingDesignation) {
			throw new ConflictException(
				'Designation with this name and level already exists'
			);
		}

		const sameLabelDesignation = await this.prisma.designation.findFirst({
			where: {
				name: {
					equals: updateDesignationDto.name,
					mode: 'insensitive',
				},
				id: {
					not: designationId,
				},
			},
		});

		if (sameLabelDesignation) {
			throw new ConflictException('Designation with this name already exists');
		}

		const updatedDesignation = await this.prisma.designation.update({
			where: { id: designationId },
			data: updateDesignationDto,
		});

		return updatedDesignation;
	}
}
