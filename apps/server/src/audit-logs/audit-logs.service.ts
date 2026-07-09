import { Injectable, Logger } from '@nestjs/common';
import { AuditLogCategory, Prisma } from '@repo/db';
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
		params?: { cursor?: string; limit?: number }
	) {
		const limit = Math.min(Math.max(params?.limit ?? 20, 1), 50);
		const rows = await this.prisma.auditLog.findMany({
			where: this.scope(category, entityId),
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
			default:
				return { category };
		}
	}
}
