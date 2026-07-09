import { Module } from '@nestjs/common';
import { AuditLogsModule } from '../audit-logs/audit-logs.module';
import { PortalOnboardingController } from './portal-onboarding.controller';
import { SupplierOnboardingService } from './services/supplier-onboarding.service';
import { SuppliersService } from './services/suppliers.service';
import { SuppliersExportService } from './services/suppliers-export.service';
import { SuppliersImportService } from './services/suppliers-import.service';
import { SuppliersParseService } from './services/suppliers-parse.service';
import { SuppliersController } from './suppliers.controller';

@Module({
	imports: [AuditLogsModule],
	providers: [
		SuppliersService,
		SuppliersExportService,
		SuppliersImportService,
		SuppliersParseService,
		SupplierOnboardingService,
	],
	controllers: [SuppliersController, PortalOnboardingController],
})
export class SuppliersModule {}
