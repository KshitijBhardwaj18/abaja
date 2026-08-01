import { Module } from '@nestjs/common';
import { AuditLogsListener } from './audit.logs.listener';
import { AuditEmitter } from './audit-emitter.service';
import { AuditLogsController } from './audit-logs.controller';
import { AuditLogsService } from './audit-logs.service';

@Module({
	controllers: [AuditLogsController],
	providers: [AuditLogsService, AuditLogsListener, AuditEmitter],
	exports: [AuditLogsService, AuditEmitter],
})
export class AuditLogsModule {}
