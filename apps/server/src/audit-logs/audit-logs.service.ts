import { Injectable, Logger } from '@nestjs/common';
import { AuditLogCategory, Prisma } from '@repo/db';
import { REQUESTER_VISIBLE_ACTIVITIES } from '@repo/enums';
import type { AuditLogEvent } from '@repo/types';
import { PrismaService } from 'src/prisma/prisma.service';

const ACTOR_SELECT = { id: true, name: true, userType: true } as const;

@Injectable()
export class AuditLogsService {
	private readonly logger = new Logger(AuditLogsService.name);

	constructor(private readonly prisma: PrismaService) {}

	async writeLog(event: AuditLogEvent) {
		try {
			await this.prisma.auditLog.create({
				data: {
					activity: event.activity,
					category: event.entity,
					userId: event.performedByUserId,
					requestId: event.requestId,
					supplierId: event.supplierId,
					freightRequestId: event.freightRequestId,
					cashPurchaseId: event.cashPurchaseId,
					dailyContractId: event.dailyContractId,
					billingInvoiceId: event.billingInvoiceId,
					description: event.description ?? null,
					metadata: event.meta
						? (event.meta as unknown as Prisma.InputJsonValue)
						: Prisma.DbNull,
				},
			});
		} catch (error) {
			this.logger.error(
				'Failed to persist audit log',
				error instanceof Error ? error.stack : JSON.stringify(error)
			);
		}
	}

	async latest(category: AuditLogCategory, entityId: string) {
		return this.prisma.auditLog.findFirst({
			where: this.scope(category, entityId),
			orderBy: { createdAt: 'desc' },
			include: { user: { select: ACTOR_SELECT } },
		});
	}

	async list(
		category: AuditLogCategory,
		entityId: string,
		params?: { cursor?: string; limit?: number },
		viewerId?: string
	) {
		const limit = Math.min(Math.max(params?.limit ?? 20, 1), 50);
		const where = await this.scopeForViewer(category, entityId, viewerId);
		const rows = await this.prisma.auditLog.findMany({
			where,
			orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
			take: limit + 1,
			...(params?.cursor ? { cursor: { id: params.cursor }, skip: 1 } : {}),
			include: { user: { select: ACTOR_SELECT } },
		});

		const hasMore = rows.length > limit;
		const entries = hasMore ? rows.slice(0, limit) : rows;

		return {
			items: entries,
			nextCursor: hasMore ? (entries[entries.length - 1]?.id ?? null) : null,
		};
	}

	private scope(
		category: AuditLogCategory,
		entityId: string
	): Prisma.AuditLogWhereInput {
		switch (category) {
			case AuditLogCategory.SUPPLIER:
				return { category, supplierId: entityId };
			case AuditLogCategory.REQUEST:
				return { category, requestId: entityId };
			case AuditLogCategory.FREIGHT_REQUEST:
				return { category, freightRequestId: entityId };
			case AuditLogCategory.CASH_PURCHASE:
				return { category, cashPurchaseId: entityId };
			case AuditLogCategory.DAILY_CONTRACT:
				return { category, dailyContractId: entityId };
			case AuditLogCategory.BILLING:
				return { category, billingInvoiceId: entityId };
			default:
				return { category };
		}
	}

	// Requester and Factory Manager only get the top-level milestones on their
	// own requisition's timeline (submitted / approved & assigned / RFQ
	// started / rejected / PO created / PO sent) - internal handler/PH/
	// supplier/quote-comparison detail is hidden from them. Only the
	// procurement handler(s) actually assigned to the requisition's lines and
	// the Purchase Head see the full trail.
	private async scopeForViewer(
		category: AuditLogCategory,
		entityId: string,
		viewerId?: string
	): Promise<Prisma.AuditLogWhereInput> {
		const base = this.scope(category, entityId);
		if (category !== AuditLogCategory.REQUEST || !viewerId) return base;

		const requisition = await this.prisma.requisition.findUnique({
			where: { id: entityId },
			select: {
				requestedById: true,
				procurementHandlerId: true,
				purchaseHeadId: true,
				factoryManagerId: true,
				lines: { select: { handlerId: true } },
			},
		});
		if (!requisition) return base;

		const hasOperationalRole =
			viewerId === requisition.procurementHandlerId ||
			viewerId === requisition.purchaseHeadId ||
			requisition.lines.some((line) => line.handlerId === viewerId);
		const isRestrictedViewer =
			(viewerId === requisition.requestedById ||
				viewerId === requisition.factoryManagerId) &&
			!hasOperationalRole;

		if (!isRestrictedViewer) return base;

		return { ...base, activity: { in: REQUESTER_VISIBLE_ACTIVITIES } };
	}
}
