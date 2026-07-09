import { Module } from '@nestjs/common';
import { AuditLogsListener } from './audit.logs.listener';
import { AuditLogsController } from './audit-logs.controller';
import { AuditLogsService } from './audit-logs.service';

@Module({
	controllers: [AuditLogsController],
	providers: [AuditLogsService, AuditLogsListener],
	exports: [AuditLogsService],
})
export class AuditLogsModule {}
