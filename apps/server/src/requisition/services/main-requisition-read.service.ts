import {
	ForbiddenException,
	Injectable,
	NotFoundException,
} from '@nestjs/common';
import { AuditLogCategory } from '@repo/db';
import { DesignationNameEnum } from '@repo/enums';
import { AuditLogsService } from 'src/audit-logs/audit-logs.service';
import { PrismaService } from 'src/prisma/prisma.service';
import { RequisitionsQueryDto } from '../dto/requisitions-query.dto';
import { buildRequisitionAccessWhere } from '../utils/requisition-access-where';

@Injectable()
export class MainRequisitionReadService {
	constructor(
		private readonly prisma: PrismaService,
		private readonly auditLogs: AuditLogsService
	) {}

	async getRequisitions(query: RequisitionsQueryDto, userId: string) {
		const where = await buildRequisitionAccessWhere(this.prisma, userId);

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
					procurementHandler: { select: { id: true, name: true } },
				},
				orderBy: { createdAt: 'desc' },
			}),
			this.prisma.requisition.count({ where }),
		]);

		return { data: requisitions, totalCount, page, limit: pageSize };
	}

	async getRequisitionById(id: string, userId: string) {
		const requisition = await this.prisma.requisition.findFirst({
			where: { id },
			include: {
				lines: {
					include: {
						category: { select: { id: true, name: true } },
						site: { select: { id: true, name: true } },
						item: { select: { id: true, name: true, type: true } },
						handler: { select: { id: true, name: true } },
						cartonSpec: true,
						boxSpec: true,
						poline: {
							select: {
								id: true,
								purchaseOrder: { select: { status: true } },
							},
						},
						rfqLineItem: {
							select: {
								id: true,
								_count: { select: { rfqSupplierItems: true } },
							},
						},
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
				procurementHandler: { select: { id: true, name: true } },
			},
		});

		if (!requisition) {
			throw new NotFoundException('Requisition not found');
		}

		await this.verifyCanOpen(requisition, userId);

		return this.scopeLinesToHandler(requisition, userId);
	}

	/**
	 * Everyone can open a requisition they were personally picked as the
	 * requester for, regardless of their own designation — same rule as the
	 * listing endpoint. On top of that: a Factory Manager can open ones
	 * assigned to them for approval, and a Procurement Handler who's the
	 * default handler always gets in. Any other Procurement Handler must
	 * still have a row in requisition_access — once they're reassigned away
	 * from every line item, that row is gone (see syncRequisitionAccess) and
	 * they're blocked from opening the requisition entirely, not just shown
	 * an empty line-items list. Purchase Head has unrestricted oversight
	 * access.
	 */
	private async verifyCanOpen(
		requisition: {
			id: string;
			requestedById: string;
			factoryManagerId: string | null;
			procurementHandlerId: string | null;
		},
		userId: string
	): Promise<void> {
		if (userId === requisition.requestedById) return;
		if (userId === requisition.procurementHandlerId) return;

		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			include: { designation: true },
		});
		const designationName = user?.designation?.name;

		if (designationName === DesignationNameEnum.PURCHASE_HEAD) return;

		if (designationName === DesignationNameEnum.FACTORY_MANAGER) {
			if (userId !== requisition.factoryManagerId) {
				throw new ForbiddenException(
					'You do not have access to this requisition'
				);
			}
			return;
		}

		if (designationName !== DesignationNameEnum.PROCUREMENT_HANDLER) {
			throw new ForbiddenException(
				'You do not have access to this requisition'
			);
		}

		const access = await this.prisma.requisitionAccess.findUnique({
			where: {
				requisitionId_userId: { requisitionId: requisition.id, userId },
			},
		});
		if (!access) {
			throw new ForbiddenException(
				'You no longer have access to this requisition'
			);
		}
	}

	/**
	 * A Procurement Handler only sees the line items they're personally
	 * assigned to — unless they're the requisition's default handler, in
	 * which case they see everything (same as Purchase Head/Requester/FM).
	 *
	 * Full access is granted by role, not just by an ID match: someone must
	 * actually hold the Requester/Purchase Head/Factory Manager designation
	 * to get the "sees everything" treatment for that field, so a
	 * Procurement Handler who happens to be recorded as requestedById (e.g.
	 * they raised the requisition themselves) still only sees their own
	 * assigned items.
	 */
	private async scopeLinesToHandler<
		T extends {
			purchaseHeadId: string | null;
			requestedById: string;
			factoryManagerId: string | null;
			procurementHandlerId: string | null;
			lines: { handler: { id: string } | null }[];
		},
	>(requisition: T, userId: string): Promise<T> {
		const isDefaultHandler = userId === requisition.procurementHandlerId;
		if (isDefaultHandler) return requisition;

		const user = await this.prisma.user.findUnique({
			where: { id: userId },
			include: { designation: true },
		});
		const designationName = user?.designation?.name;

		const isOwner =
			(userId === requisition.requestedById &&
				designationName === DesignationNameEnum.REQUESTER) ||
			(userId === requisition.purchaseHeadId &&
				designationName === DesignationNameEnum.PURCHASE_HEAD) ||
			(userId === requisition.factoryManagerId &&
				designationName === DesignationNameEnum.FACTORY_MANAGER);

		if (isOwner) return requisition;

		if (designationName !== DesignationNameEnum.PROCUREMENT_HANDLER) {
			return requisition;
		}

		return {
			...requisition,
			lines: requisition.lines.filter((line) => line.handler?.id === userId),
		};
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
