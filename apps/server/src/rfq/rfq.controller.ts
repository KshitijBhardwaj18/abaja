import {
	Body,
	Controller,
	Delete,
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
import { AddedCostLabelDto } from './dto/added-cost-label.dto';
import { CreateRfqDto } from './dto/create-rfq.dto';
import { LogQuoteDto } from './dto/log-quote.dto';
import { SendRemindersDto } from './dto/send-reminders.dto';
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
		@Param('requisitionId', ParseUUIDPipe) requisitionId: string,
		@Session() session: UserSession
	) {
		return this.readService.getRfqByRequisitionId(
			requisitionId,
			session.user.id
		);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get RFQ by ID' })
	@RequirePermissions(PERMISSIONS.RFQ_VIEW)
	async getRfqById(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.readService.getRfqById(id, session.user.id);
	}

	@Get(':id/suppliers')
	@ApiOperation({ summary: 'Get eligible suppliers for an RFQ' })
	@RequirePermissions(PERMISSIONS.RFQ_VIEW)
	async getSuppliersForRfq(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.readService.getSuppliersForRfq(id, session.user.id);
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
		@Body() dto: UpdateRfqDueDateDto,
		@Session() session: UserSession
	) {
		await this.writeService.updateDueDate(id, dto, session.user.id);
		return { message: 'Due date updated' };
	}

	@Post(':id/draft-suppliers')
	@ApiOperation({ summary: 'Add multiple suppliers to the RFQ as DRAFT' })
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async addDraftSuppliers(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: AddDraftSupplierDto,
		@Session() session: UserSession
	) {
		await this.writeService.addDraftSuppliers(
			id,
			dto.supplierIds,
			session.user.id
		);
		return { message: 'Suppliers added as draft' };
	}

	@Delete('draft-suppliers/:rfqSupplierId')
	@ApiOperation({ summary: 'Remove a DRAFT supplier from the RFQ' })
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async removeDraftSupplier(
		@Param('rfqSupplierId', ParseUUIDPipe) rfqSupplierId: string,
		@Session() session: UserSession
	) {
		await this.writeService.removeDraftSupplier(rfqSupplierId, session.user.id);
		return { message: 'Supplier removed' };
	}

	@Post(':id/send')
	@ApiOperation({ summary: 'Send RFQ to selected suppliers' })
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async sendToSuppliers(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: SendRfqDto,
		@Session() session: UserSession
	) {
		await this.writeService.sendToSuppliers(id, dto, session.user.id);
		return { message: 'RFQ sent to suppliers' };
	}

	@Post(':id/reminders')
	@ApiOperation({
		summary:
			'Stamp a reminder as sent for the given suppliers (not a real email yet)',
	})
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async sendReminders(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: SendRemindersDto,
		@Session() session: UserSession
	) {
		return this.writeService.sendReminders(id, dto, session.user.id);
	}

	@Post(':id/suppliers/:rfqSupplierId/quote')
	@ApiOperation({ summary: 'Log a quote from a supplier' })
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async logQuote(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('rfqSupplierId', ParseUUIDPipe) rfqSupplierId: string,
		@Body() dto: LogQuoteDto,
		@Session() session: UserSession
	) {
		await this.writeService.logQuote(id, rfqSupplierId, dto, session.user.id);
		return { message: 'Quote logged' };
	}

	@Post('line-items/:lineItemId/added-costs')
	@ApiOperation({
		summary:
			'Add a named cost row (e.g. Freight) to a line item, shared across all its suppliers',
	})
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async addLineItemAddedCost(
		@Param('lineItemId', ParseUUIDPipe) lineItemId: string,
		@Body() dto: AddedCostLabelDto,
		@Session() session: UserSession
	) {
		return this.writeService.addLineItemAddedCost(
			lineItemId,
			dto.label ?? '',
			session.user.id
		);
	}

	@Patch('line-items/added-costs/:addedCostId')
	@ApiOperation({ summary: 'Rename a line item added cost' })
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async renameLineItemAddedCost(
		@Param('addedCostId', ParseUUIDPipe) addedCostId: string,
		@Body() dto: AddedCostLabelDto,
		@Session() session: UserSession
	) {
		return this.writeService.renameLineItemAddedCost(
			addedCostId,
			dto.label ?? '',
			session.user.id
		);
	}

	@Delete('line-items/added-costs/:addedCostId')
	@ApiOperation({ summary: 'Delete a line item added cost' })
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	async deleteLineItemAddedCost(
		@Param('addedCostId', ParseUUIDPipe) addedCostId: string,
		@Session() session: UserSession
	) {
		await this.writeService.deleteLineItemAddedCost(
			addedCostId,
			session.user.id
		);
		return { message: 'Added cost deleted' };
	}
}
