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
import { ApiCookieAuth, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { AddForwardersDto } from './dto/add-forwarders.dto';
import { SaveFreightQuoteDto } from './dto/save-freight-quote.dto';
import { SendFreightRfqDto } from './dto/send-freight-rfq.dto';
import { SendReminderDto } from './dto/send-reminder.dto';
import { FreightRfqService } from './services/freight-rfq.service';

@ApiTags('Freight RFQ')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('freight-rfq')
export class FreightRfqController {
	constructor(private readonly freightRfqService: FreightRfqService) {}

	@Get(':freightRequestId')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	getFreightRfqDetail(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string
	) {
		return this.freightRfqService.getFreightRfqDetail(freightRequestId);
	}

	@Post(':freightRequestId/forwarders')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	addForwarders(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string,
		@Body() dto: AddForwardersDto
	) {
		return this.freightRfqService.addForwarders(
			freightRequestId,
			dto.supplierIds
		);
	}

	@Delete('forwarder/:id')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	removeForwarder(@Param('id', ParseUUIDPipe) id: string) {
		return this.freightRfqService.removeForwarder(id);
	}

	@Post(':freightRequestId/send')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	sendRfqToForwarders(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string,
		@Body() dto: SendFreightRfqDto
	) {
		return this.freightRfqService.sendRfqToForwarders(
			freightRequestId,
			dto.supplierIds
		);
	}

	@Patch('forwarder/:id/quote')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	saveQuote(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: SaveFreightQuoteDto
	) {
		return this.freightRfqService.saveQuote(id, dto);
	}

	@Get(':freightRequestId/comparison')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	getQuoteComparison(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string
	) {
		return this.freightRfqService.getQuoteComparison(freightRequestId);
	}

	@Post(':freightRequestId/award/:supplierId')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	awardForwarder(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string,
		@Param('supplierId', ParseUUIDPipe) supplierId: string
	) {
		return this.freightRfqService.awardForwarder(freightRequestId, supplierId);
	}

	@Post(':freightRequestId/send-reminder')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	sendReminder(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string,
		@Body() dto: SendReminderDto
	) {
		return this.freightRfqService.sendReminder(
			freightRequestId,
			dto.freightRequestSupplierIds
		);
	}

	@Post(':freightRequestId/unaward')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	unawardForwarder(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string
	) {
		return this.freightRfqService.unawardForwarder(freightRequestId);
	}
}
