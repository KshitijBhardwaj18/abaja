import { Module } from '@nestjs/common';
import { AuditLogsModule } from 'src/audit-logs/audit-logs.module';
import { PoController } from './po.controller';
import { GrnService } from './services/grn.service';
import { PoService } from './services/po.service';

@Module({
	imports: [AuditLogsModule],
	providers: [PoService, GrnService],
	controllers: [PoController],
})
export class PoModule {}
