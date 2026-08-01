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
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { AddForwardersDto } from './dto/add-forwarders.dto';
import { CreateQuoteFieldDto } from './dto/create-quote-field.dto';
import { SaveFieldValuesDto } from './dto/save-field-values.dto';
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
		@Body() dto: AddForwardersDto,
		@Session() session: UserSession
	) {
		return this.freightRfqService.addForwarders(
			freightRequestId,
			dto.supplierIds,
			session.user.id
		);
	}

	@Delete('forwarder/:id')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	removeForwarder(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.freightRfqService.removeForwarder(id, session.user.id);
	}

	@Post(':freightRequestId/send')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	sendRfqToForwarders(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string,
		@Body() dto: SendFreightRfqDto,
		@Session() session: UserSession
	) {
		return this.freightRfqService.sendRfqToForwarders(
			freightRequestId,
			dto.supplierIds,
			session.user.id
		);
	}

	@Get(':freightRequestId/comparison')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	getQuoteComparison(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string
	) {
		return this.freightRfqService.getQuoteComparison(freightRequestId);
	}

	@Post(':freightRequestId/quote-fields')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	addQuoteField(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string,
		@Body() dto: CreateQuoteFieldDto,
		@Session() session: UserSession
	) {
		return this.freightRfqService.addQuoteField(
			freightRequestId,
			dto.name,
			session.user.id
		);
	}

	@Patch('quote-fields/:fieldId')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	renameQuoteField(
		@Param('fieldId', ParseUUIDPipe) fieldId: string,
		@Body() dto: CreateQuoteFieldDto,
		@Session() session: UserSession
	) {
		return this.freightRfqService.renameQuoteField(
			fieldId,
			dto.name,
			session.user.id
		);
	}

	@Delete('quote-fields/:fieldId')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	deleteQuoteField(
		@Param('fieldId', ParseUUIDPipe) fieldId: string,
		@Session() session: UserSession
	) {
		return this.freightRfqService.deleteQuoteField(fieldId, session.user.id);
	}

	@Patch('forwarder/:id/field-values')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	saveFieldValues(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: SaveFieldValuesDto,
		@Session() session: UserSession
	) {
		return this.freightRfqService.saveFieldValues(id, dto, session.user.id);
	}

	@Post(':freightRequestId/award/:supplierId')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	awardForwarder(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string,
		@Param('supplierId', ParseUUIDPipe) supplierId: string,
		@Session() session: UserSession
	) {
		return this.freightRfqService.awardForwarder(
			freightRequestId,
			supplierId,
			session.user.id
		);
	}

	@Post(':freightRequestId/send-reminder')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	sendReminder(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string,
		@Body() dto: SendReminderDto,
		@Session() session: UserSession
	) {
		return this.freightRfqService.sendReminder(
			freightRequestId,
			dto.freightRequestSupplierIds,
			session.user.id
		);
	}

	@Post(':freightRequestId/unaward')
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	unawardForwarder(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string,
		@Session() session: UserSession
	) {
		return this.freightRfqService.unawardForwarder(
			freightRequestId,
			session.user.id
		);
	}
}
