import { Injectable } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';
import type { AuditLogEvent } from '@repo/types';
import { AuditEvents } from './audit-logs.events';
import { AuditLogsService } from './audit-logs.service';

@Injectable()
export class AuditLogsListener {
	constructor(private readonly auditLogsService: AuditLogsService) {}

	@OnEvent(AuditEvents.LOG)
	async handleAuditEvent(event: AuditLogEvent) {
		await this.auditLogsService.writeLog(event);
	}
}
