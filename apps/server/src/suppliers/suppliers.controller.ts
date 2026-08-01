import {
	BadRequestException,
	Body,
	Controller,
	Get,
	Param,
	Patch,
	Post,
	Query,
	Res,
	UploadedFile,
	UseGuards,
	UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
	ApiBody,
	ApiConsumes,
	ApiCookieAuth,
	ApiOperation,
	ApiTags,
} from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
import type { Response } from 'express';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { CreateSupplierDto } from './dto/create-supplier.dto';
import {
	AuditLogQueryDto,
	ReviewOnboardingDto,
	UpdateAddressesDto,
	UpdateCompanyDto,
	UpdateContactsDto,
} from './dto/onboarding.dto';
import { SuppliersQueryDto } from './dto/suppliers-query.dto';
import { SupplierOnboardingService } from './services/supplier-onboarding.service';
import { SuppliersService } from './services/suppliers.service';
import { SuppliersExportService } from './services/suppliers-export.service';
import { SuppliersImportService } from './services/suppliers-import.service';

@ApiTags('Suppliers')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('suppliers')
export class SuppliersController {
	constructor(
		private readonly suppliersService: SuppliersService,
		private readonly exportService: SuppliersExportService,
		private readonly importService: SuppliersImportService,
		private readonly onboardingService: SupplierOnboardingService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get supplier statistics' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_VIEW)
	async getStats() {
		return this.suppliersService.getStats();
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all suppliers (unpaginated, for dropdowns)' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllSuppliers() {
		return this.suppliersService.getAllSuppliers();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export suppliers as Excel' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_EXPORT)
	async exportSuppliers(
		@Query() query: SuppliersQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.exportService.exportSuppliers(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get suppliers with pagination' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_VIEW)
	async getSuppliers(@Query() query: SuppliersQueryDto) {
		return this.suppliersService.getSuppliers(query);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new supplier' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_CREATE)
	async createSupplier(
		@Body() dto: CreateSupplierDto,
		@Session() session: UserSession
	) {
		return this.suppliersService.createSupplier(dto, session.user.id);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Import suppliers from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.SUPPLIERS_IMPORT)
	async uploadSuppliers(
		@UploadedFile() file: Express.Multer.File,
		@Session() session: UserSession
	) {
		if (!file) throw new BadRequestException('No file uploaded');
		return this.importService.uploadSuppliers(file, session.user.id);
	}

	@Post(':id/invite')
	@ApiOperation({ summary: 'Send or resend the supplier onboarding invite' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_UPDATE)
	async inviteSupplier(
		@Param('id') id: string,
		@Session() session: UserSession
	) {
		return this.suppliersService.inviteSupplier(id, session.user.id);
	}

	@Patch(':id/toggle-status')
	@ApiOperation({ summary: 'Toggle supplier status (activate/deactivate)' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_UPDATE)
	async toggleSupplierStatus(@Param('id') id: string) {
		return this.suppliersService.toggleSupplierStatus(id);
	}

	@Get(':id/onboarding')
	@ApiOperation({ summary: "Get a supplier's onboarding state + completion" })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_VIEW)
	async getOnboarding(@Param('id') id: string) {
		return this.onboardingService.getOnboarding(id);
	}

	@Get(':id/onboarding/audit-log')
	@ApiOperation({ summary: "Get a supplier's onboarding activity log" })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_VIEW)
	async getOnboardingAuditLog(
		@Param('id') id: string,
		@Query() query: AuditLogQueryDto
	) {
		return this.onboardingService.getAuditLog(id, query);
	}

	@Patch(':id/onboarding/company')
	@ApiOperation({ summary: 'Save a supplier Company Information section' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_UPDATE)
	async saveOnboardingCompany(
		@Param('id') id: string,
		@Body() dto: UpdateCompanyDto,
		@Session() session: UserSession
	) {
		return this.onboardingService.saveCompany(id, session.user.id, dto);
	}

	@Patch(':id/onboarding/contacts')
	@ApiOperation({ summary: 'Save a supplier Contacts section' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_UPDATE)
	async saveOnboardingContacts(
		@Param('id') id: string,
		@Body() dto: UpdateContactsDto,
		@Session() session: UserSession
	) {
		return this.onboardingService.saveContacts(id, session.user.id, dto);
	}

	@Patch(':id/onboarding/addresses')
	@ApiOperation({ summary: 'Save a supplier Addresses section' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_UPDATE)
	async saveOnboardingAddresses(
		@Param('id') id: string,
		@Body() dto: UpdateAddressesDto,
		@Session() session: UserSession
	) {
		return this.onboardingService.saveAddresses(id, session.user.id, dto);
	}

	@Post(':id/onboarding/submit')
	@ApiOperation({ summary: 'Submit a supplier onboarding for review' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_UPDATE)
	async submitOnboarding(
		@Param('id') id: string,
		@Session() session: UserSession
	) {
		return this.onboardingService.submitForReview(id, session.user.id);
	}

	@Post(':id/onboarding/review')
	@ApiOperation({ summary: 'Approve or reject a supplier onboarding' })
	@RequirePermissions(PERMISSIONS.SUPPLIERS_UPDATE)
	async reviewOnboarding(
		@Param('id') id: string,
		@Body() dto: ReviewOnboardingDto,
		@Session() session: UserSession
	) {
		return this.onboardingService.review(id, session.user.id, dto);
	}
}
