import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	Query,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { BillingQueryDto } from './dto/billing-query.dto';
import { CreateSupplierInvoiceDto } from './dto/create-supplier-invoice.dto';
import { UpdateSupplierInvoiceDto } from './dto/update-supplier-invoice.dto';
import { BillingService } from './services/billing.service';

@ApiTags('Billing')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('billing')
export class BillingController {
	constructor(private readonly billingService: BillingService) {}

	@Get()
	@ApiOperation({ summary: 'Get supplier invoices with pagination' })
	@RequirePermissions(PERMISSIONS.BILLING_VIEW)
	async getAll(
		@Session() session: UserSession,
		@Query() query: BillingQueryDto
	) {
		return this.billingService.getAll(query, session.user.id);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a supplier invoice by ID' })
	@RequirePermissions(PERMISSIONS.BILLING_VIEW)
	async getById(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string
	) {
		return this.billingService.getById(id, session.user.id);
	}

	@Post()
	@ApiOperation({ summary: 'Create a supplier invoice' })
	@RequirePermissions(PERMISSIONS.BILLING_CREATE)
	async create(
		@Session() session: UserSession,
		@Body() dto: CreateSupplierInvoiceDto
	) {
		return this.billingService.create(dto, session.user.id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a supplier invoice' })
	@RequirePermissions(PERMISSIONS.BILLING_UPDATE)
	async update(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateSupplierInvoiceDto
	) {
		return this.billingService.update(id, dto, session.user.id);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a supplier invoice' })
	@RequirePermissions(PERMISSIONS.BILLING_DELETE)
	async delete(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string
	) {
		return this.billingService.delete(id, session.user.id);
	}

	@Patch(':id/close')
	@ApiOperation({ summary: 'Mark a supplier invoice as closed (handler side)' })
	@RequirePermissions(PERMISSIONS.BILLING_CLOSE)
	async closeByHandler(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string
	) {
		return this.billingService.closeByHandler(id, session.user.id);
	}

	@Patch(':id/close-accounts')
	@ApiOperation({
		summary: 'Mark a supplier invoice as closed (accounts side)',
	})
	@RequirePermissions(PERMISSIONS.BILLING_ACCOUNTS_CLOSE)
	async closeByAccounts(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string
	) {
		return this.billingService.closeByAccounts(id, session.user.id);
	}

	@Patch(':id/reopen')
	@ApiOperation({ summary: 'Reopen a closed supplier invoice' })
	@RequirePermissions(PERMISSIONS.BILLING_UPDATE)
	async reopen(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string
	) {
		return this.billingService.reopen(id, session.user.id);
	}
}
