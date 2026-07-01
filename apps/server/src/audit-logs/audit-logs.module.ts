import { Module } from '@nestjs/common';
import { AuditLogsListener } from './audit.logs.listener';
import { AuditLogsService } from './audit-logs.service';

@Module({
	providers: [AuditLogsService, AuditLogsListener],
	exports: [AuditLogsService],
})
export class AuditLogsModule {}
