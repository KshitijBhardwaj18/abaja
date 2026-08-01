import {
	BadRequestException,
	Controller,
	Get,
	Param,
	ParseUUIDPipe,
	Query,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AuditLogCategory } from '@repo/db';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { AuditLogsService } from './audit-logs.service';

const VALID_CATEGORIES = new Set(Object.values(AuditLogCategory));

@ApiTags('Audit Logs')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('audit-logs')
export class AuditLogsController {
	constructor(private readonly auditLogsService: AuditLogsService) {}

	@Get(':category/:referenceId')
	@ApiOperation({ summary: 'Get audit logs by category and reference ID' })
	async getAuditLogs(
		@Param('category') category: string,
		@Param('referenceId', ParseUUIDPipe) referenceId: string,
		@Session() session: UserSession,
		@Query('cursor') cursor?: string,
		@Query('limit') limit?: string
	) {
		if (!VALID_CATEGORIES.has(category as AuditLogCategory)) {
			throw new BadRequestException(
				`Invalid category. Must be one of: ${[...VALID_CATEGORIES].join(', ')}`
			);
		}

		const parsedLimit = limit ? Number(limit) : undefined;
		if (
			parsedLimit !== undefined &&
			(!Number.isInteger(parsedLimit) || parsedLimit < 1)
		) {
			throw new BadRequestException('Limit must be a positive integer');
		}

		return this.auditLogsService.list(
			category as AuditLogCategory,
			referenceId,
			{ cursor, limit: parsedLimit },
			session.user.id
		);
	}
}
