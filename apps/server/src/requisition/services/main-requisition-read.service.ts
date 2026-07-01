import { Injectable, NotFoundException } from '@nestjs/common';
import { AuditLogCategory, Prisma } from '@repo/db';
import { AuditLogsService } from 'src/audit-logs/audit-logs.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { RequisitionsQueryDto } from '../dto/requisitions-query.dto';

@Injectable()
export class MainRequisitionReadService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditLogs: AuditLogsService
	) {}

	async getRequisitions(query: RequisitionsQueryDto) {
		const where: Prisma.RequisitionWhereInput = {};

		if (query.status) {
			where.status = query.status;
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

		const page = Math.max(1, Number.isFinite(query.page) ? query.page : 1);
		const pageSize = Math.min(
			100,
			Math.max(1, Number.isFinite(query.limit) ? query.limit : 10)
		);
		const skip = (page - 1) * pageSize;

		const [requisitions, totalCount] = await Promise.all([
			this.prisma.requisition.findMany({
				where,
				skip,
				take: pageSize,
				include: {
					lines: {
						select: {
							category: { select: { id: true, name: true } },
						},
					},
					requestedBy: { select: { id: true, name: true, email: true } },
					organisation: { select: { id: true, name: true, code: true } },
				},
				orderBy: { createdAt: 'desc' },
			}),
			this.prisma.requisition.count({ where }),
		]);

		return { data: requisitions, totalCount, page, limit: pageSize };
	}

	async getRequisitionById(id: string) {
		const requisition = await this.prisma.requisition.findFirst({
			where: { id },
			include: {
				lines: {
					include: {
						category: { select: { id: true, name: true } },
						site: { select: { id: true, name: true } },
						item: { select: { id: true, name: true, type: true } },
						handler: { select: { id: true, name: true } },
						attachments: {
							select: {
								id: true,
								name: true,
								url: true,
								type: true,
								key: true,
							},
							orderBy: { createdAt: 'asc' },
						},
					},
					orderBy: { createdAt: 'asc' },
				},
				attachments: {
					where: { itemId: null },
					select: {
						id: true,
						name: true,
						url: true,
						type: true,
						key: true,
					},
					orderBy: { createdAt: 'asc' },
				},
				requestedBy: { select: { id: true, name: true, email: true } },
				organisation: { select: { id: true, name: true, code: true } },
				factoryManager: { select: { id: true, name: true } },
				purchaseHead: { select: { id: true, name: true } },
				procurementHandler1: { select: { id: true, name: true } },
			},
		});

		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		return requisition;
	}

	async getRevisionThreads(requisitionId: string) {
		return this.prisma.requisitionRevisionThread.findMany({
			where: { requisitionId },
			include: {
				user: { select: { id: true, name: true } },
			},
			orderBy: { createdAt: 'desc' },
		});
	}

	async getAuditLog(
		requisitionId: string,
		params?: { cursor?: string; limit?: number }
	) {
		const requisition = await this.prisma.requisition.findUnique({
			where: { id: requisitionId },
			select: { id: true },
		});

		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		const page = await this.auditLogs.list(
			AuditLogCategory.REQUEST,
			requisitionId,
			params
		);

		return {
			items: page.items.map((entry) => ({
				id: entry.id,
				activity: entry.activity,
				description: entry.description,
				metadata: entry.metadata,
				createdAt: entry.createdAt,
				user: entry.user,
			})),
			nextCursor: page.nextCursor,
		};
	}
}
