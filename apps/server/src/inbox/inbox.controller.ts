import {
	Body,
	Controller,
	Get,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	Query,
	Res,
	StreamableFile,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import type { Response } from 'express';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { InboxQueryDto } from './dto/inbox-query.dto';
import { ReplyEmailDto } from './dto/reply-email.dto';
import { UpdateInboxDto } from './dto/update-inbox.dto';
import { InboxReadService } from './services/inbox-read.service';
import { InboxWriteService } from './services/inbox-write.service';

@ApiTags('Inbox')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('inbox')
export class InboxController {
	constructor(
		private readonly readService: InboxReadService,
		private readonly writeService: InboxWriteService
	) {}

	@Get()
	@ApiOperation({ summary: 'List inbound supplier emails' })
	@RequirePermissions(PERMISSIONS.INBOX_VIEW)
	async getInbox(@Query() query: InboxQueryDto) {
		return this.readService.getInbox(query);
	}

	@Get('sent')
	@ApiOperation({ summary: 'List sent supplier emails' })
	@RequirePermissions(PERMISSIONS.INBOX_VIEW)
	async getSent(@Query() query: InboxQueryDto) {
		return this.readService.getSent(query);
	}

	@Get('sent/:id')
	@ApiOperation({ summary: 'Get a sent email with prev/next in the Sent box' })
	@RequirePermissions(PERMISSIONS.INBOX_VIEW)
	async getSentDetail(
		@Param('id', ParseUUIDPipe) id: string,
		@Query() query: InboxQueryDto
	) {
		return this.readService.getSentDetail(id, query);
	}

	@Get('handlers')
	@ApiOperation({ summary: 'List RFQ handlers for filtering' })
	@RequirePermissions(PERMISSIONS.INBOX_VIEW)
	async getHandlers() {
		return this.readService.getHandlers();
	}

	@Get('options/rfqs')
	@ApiOperation({ summary: 'Searchable RFQ list for re-linking' })
	@RequirePermissions(PERMISSIONS.INBOX_VIEW)
	async getRfqOptions(@Query('search') search?: string) {
		return this.readService.getRfqOptions(search);
	}

	@Get('options/rfqs/:rfqId/suppliers')
	@ApiOperation({ summary: 'Suppliers of an RFQ for re-linking' })
	@RequirePermissions(PERMISSIONS.INBOX_VIEW)
	async getRfqSupplierOptions(@Param('rfqId', ParseUUIDPipe) rfqId: string) {
		return this.readService.getRfqSupplierOptions(rfqId);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get an inbound email with full detail' })
	@RequirePermissions(PERMISSIONS.INBOX_VIEW)
	async getDetail(
		@Param('id', ParseUUIDPipe) id: string,
		@Query() query: InboxQueryDto
	) {
		return this.readService.getDetail(id, query);
	}

	@Get(':id/attachments/:attachmentId')
	@ApiOperation({ summary: 'Download an email attachment' })
	@RequirePermissions(PERMISSIONS.INBOX_VIEW)
	async getAttachment(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('attachmentId', ParseUUIDPipe) attachmentId: string,
		@Res({ passthrough: true }) res: Response
	): Promise<StreamableFile> {
		const file = await this.readService.getAttachment(id, attachmentId);
		const asciiName =
			file.fileName
				.replace(/[^\x20-\x7E]/g, '_')
				.replace(/["\\]/g, '')
				.trim() || 'attachment';
		const encodedName = encodeURIComponent(file.fileName);
		res.set({
			'Content-Type': file.contentType,
			'Content-Disposition': `attachment; filename="${asciiName}"; filename*=UTF-8''${encodedName}`,
		});
		return new StreamableFile(file.buffer);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Re-tag, review, or re-link an inbound email' })
	@RequirePermissions(PERMISSIONS.INBOX_MANAGE)
	async update(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateInboxDto
	) {
		return this.writeService.update(id, dto);
	}

	@Post(':id/reply')
	@ApiOperation({ summary: 'Send a live reply to the supplier' })
	@RequirePermissions(PERMISSIONS.INBOX_MANAGE)
	async reply(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: ReplyEmailDto,
		@Session() session: UserSession
	) {
		return this.writeService.reply(id, dto, session.user.id);
	}

	@Post(':id/draft/discard')
	@ApiOperation({ summary: 'Discard the AI-drafted reply for an email' })
	@RequirePermissions(PERMISSIONS.INBOX_MANAGE)
	async discardDraft(@Param('id', ParseUUIDPipe) id: string) {
		return this.writeService.discardDraft(id);
	}
}
