import {
	Body,
	Controller,
	Get,
	Param,
	ParseUUIDPipe,
	Patch,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { AwardLineItemDto } from './dto/award-line-item.dto';
import { RejectAwardDto } from './dto/reject-award.dto';
import { QuoteComparisonReadService } from './services/quote-comparison-read.service';
import { QuoteComparisonWriteService } from './services/quote-comparison-write.service';

@ApiTags('quote-comparison')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('quote-comparison')
export class QuoteComparisonController {
	constructor(
		private readonly readService: QuoteComparisonReadService,
		private readonly writeService: QuoteComparisonWriteService
	) {}

	@Get('rfq/:rfqId')
	@RequirePermissions(PERMISSIONS.RFQ_VIEW)
	@ApiOperation({ summary: 'Get quote comparison data for an RFQ' })
	getComparison(@Param('rfqId', ParseUUIDPipe) rfqId: string) {
		return this.readService.getComparisonByRfqId(rfqId);
	}

	@Patch('rfq/:rfqId/line-items/:lineItemId/award')
	@RequirePermissions(PERMISSIONS.RFQ_MANAGE)
	@ApiOperation({
		summary: 'Award a line item to a supplier (null to unconfirm)',
	})
	awardLineItem(
		@Param('rfqId', ParseUUIDPipe) rfqId: string,
		@Param('lineItemId', ParseUUIDPipe) lineItemId: string,
		@Body() dto: AwardLineItemDto,
		@Session() session: UserSession
	) {
		return this.writeService.awardLineItem(
			rfqId,
			lineItemId,
			dto,
			session.user.id
		);
	}

	@Patch('rfq/:rfqId/line-items/:lineItemId/approve')
	@RequirePermissions(PERMISSIONS.RFQ_APPROVE)
	@ApiOperation({ summary: 'PH approves an awarded line item' })
	approveAward(
		@Param('rfqId', ParseUUIDPipe) rfqId: string,
		@Param('lineItemId', ParseUUIDPipe) lineItemId: string,
		@Session() session: UserSession
	) {
		return this.writeService.approveAward(rfqId, lineItemId, session.user.id);
	}

	@Patch('rfq/:rfqId/line-items/:lineItemId/reject')
	@RequirePermissions(PERMISSIONS.RFQ_APPROVE)
	@ApiOperation({ summary: 'PH rejects an awarded line item with reason' })
	rejectAward(
		@Param('rfqId', ParseUUIDPipe) rfqId: string,
		@Param('lineItemId', ParseUUIDPipe) lineItemId: string,
		@Body() dto: RejectAwardDto,
		@Session() session: UserSession
	) {
		return this.writeService.rejectAward(
			rfqId,
			lineItemId,
			dto,
			session.user.id
		);
	}
}
