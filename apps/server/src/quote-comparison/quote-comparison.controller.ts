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
	getComparison(
		@Param('rfqId', ParseUUIDPipe) rfqId: string,
		@Session() session: UserSession
	) {
		return this.readService.getComparisonByRfqId(rfqId, session.user.id);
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
}
