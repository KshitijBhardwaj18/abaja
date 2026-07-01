import {
	Body,
	Controller,
	Get,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { AddDraftSupplierDto } from './dto/add-draft-supplier.dto';
import { CreateRfqDto } from './dto/create-rfq.dto';
import { LogQuoteDto } from './dto/log-quote.dto';
import { SendRfqDto } from './dto/send-rfq.dto';
import { UpdateRfqDueDateDto } from './dto/update-rfq-due-date.dto';
import { RfqReadService } from './services/rfq-read.service';
import { RfqWriteService } from './services/rfq-write.service';

@ApiTags('RFQ')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('rfq')
export class RfqController {
	constructor(
		private readonly readService: RfqReadService,
		private readonly writeService: RfqWriteService
	) {}

	// ─── Read endpoints ────────────────────────────────────────────────

	@Get('requisition/:requisitionId')
	@ApiOperation({ summary: 'Get RFQ for a requisition' })
	@RequirePermissions(PERMISSIONS.RFQ_VIEW)
	async getRfqByRequisition(
		@Param('requisitionId', ParseUUIDPipe) requisitionId: string
	) {
		return this.readService.getRfqByRequisitionId(requisitionId);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get RFQ by ID' })
	@RequirePermissions(PERMISSIONS.RFQ_VIEW)
	async getRfqById(@Param('id', ParseUUIDPipe) id: string) {
		return this.readService.getRfqById(id);
	}

	@Get(':id/suppliers')
	@ApiOperation({ summary: 'Get eligible suppliers for an RFQ' })
	@RequirePermissions(PERMISSIONS.RFQ_VIEW)
	async getSuppliersForRfq(@Param('id', ParseUUIDPipe) id: string) {
		return this.readService.getSuppliersForRfq(id);
	}

	// ─── Write endpoints ───────────────────────────────────────────────

	@Post()
	@ApiOperation({
		summary: 'Create an RFQ for a requisition in SOURCING status',
	})
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async createRfq(@Body() dto: CreateRfqDto, @Session() session: UserSession) {
		await this.writeService.createRfq(dto, session.user.id);
		return { message: 'RFQ created' };
	}

	@Patch(':id/due-date')
	@ApiOperation({ summary: 'Update RFQ due date' })
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async updateDueDate(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateRfqDueDateDto
	) {
		await this.writeService.updateDueDate(id, dto);
		return { message: 'Due date updated' };
	}

	@Post(':id/draft-suppliers')
	@ApiOperation({ summary: 'Add multiple suppliers to the RFQ as DRAFT' })
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async addDraftSuppliers(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: AddDraftSupplierDto
	) {
		await this.writeService.addDraftSuppliers(id, dto.supplierIds);
		return { message: 'Suppliers added as draft' };
	}

	@Post(':id/send')
	@ApiOperation({ summary: 'Send RFQ to selected suppliers' })
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async sendToSuppliers(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: SendRfqDto
	) {
		await this.writeService.sendToSuppliers(id, dto);
		return { message: 'RFQ sent to suppliers' };
	}

	@Post(':id/suppliers/:rfqSupplierId/quote')
	@ApiOperation({ summary: 'Log a quote from a supplier' })
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async logQuote(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('rfqSupplierId', ParseUUIDPipe) rfqSupplierId: string,
		@Body() dto: LogQuoteDto
	) {
		await this.writeService.logQuote(id, rfqSupplierId, dto);
		return { message: 'Quote logged' };
	}
}
