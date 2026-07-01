import { Body, Controller, Get, Patch, Post, Query } from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
import {
	AuditLogQueryDto,
	UpdateAddressesDto,
	UpdateCompanyDto,
	UpdateContactsDto,
} from './dto/onboarding.dto';
import { SupplierOnboardingService } from './services/supplier-onboarding.service';

@ApiTags('Supplier Portal')
@ApiCookieAuth()
@Controller('supplier-portal/onboarding')
export class PortalOnboardingController {
	constructor(private readonly onboardingService: SupplierOnboardingService) {}

	@Get()
	@ApiOperation({
		summary: "Get the authenticated supplier's onboarding state + completion",
	})
	async getOnboarding(@Session() session: UserSession) {
		const supplierId = await this.onboardingService.resolveSupplierId(
			session.user.id
		);
		return this.onboardingService.getOnboarding(supplierId);
	}

	@Get('audit-log')
	@ApiOperation({
		summary: "Get the authenticated supplier's onboarding activity log",
	})
	async getAuditLog(
		@Session() session: UserSession,
		@Query() query: AuditLogQueryDto
	) {
		const supplierId = await this.onboardingService.resolveSupplierId(
			session.user.id
		);
		return this.onboardingService.getAuditLog(supplierId, query);
	}

	@Patch('company')
	@ApiOperation({ summary: 'Save the Company Information section' })
	async saveCompany(
		@Session() session: UserSession,
		@Body() dto: UpdateCompanyDto
	) {
		const supplierId = await this.onboardingService.resolveSupplierId(
			session.user.id
		);
		return this.onboardingService.saveCompany(supplierId, session.user.id, dto);
	}

	@Patch('contacts')
	@ApiOperation({ summary: 'Save the Contacts section' })
	async saveContacts(
		@Session() session: UserSession,
		@Body() dto: UpdateContactsDto
	) {
		const supplierId = await this.onboardingService.resolveSupplierId(
			session.user.id
		);
		return this.onboardingService.saveContacts(
			supplierId,
			session.user.id,
			dto
		);
	}

	@Patch('addresses')
	@ApiOperation({ summary: 'Save the Addresses section' })
	async saveAddresses(
		@Session() session: UserSession,
		@Body() dto: UpdateAddressesDto
	) {
		const supplierId = await this.onboardingService.resolveSupplierId(
			session.user.id
		);
		return this.onboardingService.saveAddresses(
			supplierId,
			session.user.id,
			dto
		);
	}

	@Post('submit')
	@ApiOperation({ summary: 'Submit the onboarding for review' })
	async submit(@Session() session: UserSession) {
		const supplierId = await this.onboardingService.resolveSupplierId(
			session.user.id
		);
		return this.onboardingService.submitForReview(supplierId, session.user.id);
	}
}
