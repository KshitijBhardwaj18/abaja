import {
	BadRequestException,
	Body,
	Controller,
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
import { Session, type UserSession } from '@thallesp/nestjs-better-auth';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { AddRevisionCommentDto } from './dto/add-revision-comment.dto';
import { ApproveRequisitionDto } from './dto/approve-requisition.dto';
import { CreateRequisitionDto } from './dto/create-requisition.dto';
import { RejectRequisitionDto } from './dto/reject-requisition.dto';
import { RequisitionsQueryDto } from './dto/requisitions-query.dto';
import { UpdateEtaDateDto } from './dto/update-eta-date.dto';
import { UpdateRequisitionDto } from './dto/update-requisition.dto';
import { MainRequisitionReadService } from './services/main-requisition-read.service';
import { MainRequisitionWriteService } from './services/main-requisition-write.service';
import { RequisitionWriteService } from './services/requisition-write.service';

@ApiTags('Requisitions')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('requisitions')
export class RequisitionController {
	constructor(
		private readonly mainReadService: MainRequisitionReadService,
		private readonly mainWriteService: MainRequisitionWriteService,
		private readonly writeService: RequisitionWriteService
	) {}

	@Get()
	@ApiOperation({ summary: 'Get my requisitions' })
	@RequirePermissions(PERMISSIONS.REQUESTS_VIEW)
	async getRequisitions(@Query() query: RequisitionsQueryDto) {
		return this.mainReadService.getRequisitions(query);
	}

	@Get(':id/revision-threads')
	@ApiOperation({ summary: 'Get revision threads for a requisition' })
	@RequirePermissions(PERMISSIONS.REQUESTS_VIEW)
	async getRevisionThreads(@Param('id', ParseUUIDPipe) id: string) {
		return this.mainReadService.getRevisionThreads(id);
	}

	@Get(':id/audit-log')
	@ApiOperation({ summary: 'Get audit log for a requisition' })
	@RequirePermissions(PERMISSIONS.REQUESTS_VIEW)
	async getAuditLog(
		@Param('id', ParseUUIDPipe) id: string,
		@Query('cursor') cursor?: string,
		@Query('limit') limit?: string
	) {
		const parsedLimit = limit ? Number(limit) : undefined;
		if (
			parsedLimit !== undefined &&
			(!Number.isInteger(parsedLimit) || parsedLimit < 1)
		) {
			throw new BadRequestException('Limit must be a positive integer');
		}
		return this.mainReadService.getAuditLog(id, {
			cursor,
			limit: parsedLimit,
		});
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a requisition by ID' })
	@RequirePermissions(PERMISSIONS.REQUESTS_VIEW)
	async getRequisitionById(@Param('id', ParseUUIDPipe) id: string) {
		return this.mainReadService.getRequisitionById(id);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new requisition' })
	@RequirePermissions(PERMISSIONS.REQUESTS_CREATE)
	async createRequisition(
		@Body() dto: CreateRequisitionDto,
		@Session() session: UserSession
	) {
		return this.mainWriteService.createRequisition(dto, session.user.id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a requisition (draft or needs-revision)' })
	@RequirePermissions(PERMISSIONS.REQUESTS_EDIT)
	async updateRequisition(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateRequisitionDto,
		@Session() session: UserSession
	) {
		return this.mainWriteService.updateRequisition(id, dto, session.user.id);
	}

	@Post(':id/duplicate')
	@ApiOperation({ summary: 'Duplicate a requisition as a new draft' })
	@RequirePermissions(PERMISSIONS.REQUESTS_CREATE)
	async duplicateRequisition(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.mainWriteService.duplicateRequisition(id, session.user.id);
	}

	@Patch(':id/cancel')
	@ApiOperation({ summary: 'Cancel a draft requisition' })
	@RequirePermissions(PERMISSIONS.REQUESTS_CREATE)
	async cancelRequisition(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.mainWriteService.cancelRequisition(id, session.user.id);
	}

	@Patch(':id/submit')
	@ApiOperation({ summary: 'Submit a draft requisition for approval' })
	@RequirePermissions(PERMISSIONS.REQUESTS_CREATE)
	async submitRequisition(@Param('id', ParseUUIDPipe) id: string) {
		return this.writeService.submitRequisition(id);
	}

	@Patch(':id/resubmit')
	@ApiOperation({ summary: 'Resubmit a returned requisition' })
	@RequirePermissions(PERMISSIONS.REQUESTS_CREATE)
	async reSubmitRequisition(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.writeService.reSubmitRequisition(id, session.user.id);
	}

	@Patch(':id/approve')
	@ApiOperation({ summary: 'Approve a requisition at its current stage' })
	@RequirePermissions(PERMISSIONS.REQUESTS_APPROVE)
	async approve(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: ApproveRequisitionDto,
		@Session() session: UserSession
	) {
		return this.writeService.approve(id, session.user.id, dto);
	}

	@Patch(':id/reject')
	@ApiOperation({ summary: 'Reject a requisition at its current stage' })
	@RequirePermissions(PERMISSIONS.REQUESTS_REJECT)
	async reject(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: RejectRequisitionDto,
		@Session() session: UserSession
	) {
		return this.writeService.reject(id, session.user.id, dto.reason);
	}

	@Patch(':id/request-revision')
	@ApiOperation({ summary: 'Return a requisition for revision' })
	@RequirePermissions(PERMISSIONS.REQUESTS_APPROVE)
	async requestRevision(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: RejectRequisitionDto,
		@Session() session: UserSession
	) {
		return this.writeService.requestRevision(id, session.user.id, dto.reason);
	}

	@Post(':id/revision-threads')
	@ApiOperation({ summary: 'Add a revision thread comment' })
	@RequirePermissions(PERMISSIONS.REQUESTS_CREATE)
	async addRevisionComment(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: AddRevisionCommentDto,
		@Session() session: UserSession
	) {
		return this.writeService.addRevisionComment(
			id,
			session.user.id,
			dto.comments
		);
	}

	@Patch(':id/lines/:lineId/approve')
	@ApiOperation({ summary: 'Approve a line item' })
	@RequirePermissions(PERMISSIONS.REQUESTS_APPROVE)
	async approveLineItem(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('lineId', ParseUUIDPipe) lineId: string,
		@Session() session: UserSession
	) {
		return this.writeService.approveLineItem(id, lineId, session.user.id);
	}

	@Patch(':id/lines/:lineId/return')
	@ApiOperation({ summary: 'Return a line item for revision' })
	@RequirePermissions(PERMISSIONS.REQUESTS_APPROVE)
	async returnLineItem(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('lineId', ParseUUIDPipe) lineId: string,
		@Body() dto: RejectRequisitionDto,
		@Session() session: UserSession
	) {
		return this.writeService.returnLineItem(
			id,
			lineId,
			session.user.id,
			dto.reason
		);
	}

	@Patch(':id/lines/:lineId/cancel')
	@ApiOperation({ summary: 'Cancel a line item' })
	@RequirePermissions(PERMISSIONS.REQUESTS_CREATE)
	async cancelLineItem(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('lineId', ParseUUIDPipe) lineId: string,
		@Session() session: UserSession
	) {
		return this.writeService.cancelLineItem(id, lineId, session.user.id);
	}

	@Patch(':id/lines/:lineId/eta')
	@ApiOperation({ summary: 'Update ETA date for a line item' })
	@RequirePermissions(PERMISSIONS.REQUESTS_EDIT)
	async updateEtaDate(
		@Param('id', ParseUUIDPipe) id: string,
		@Param('lineId', ParseUUIDPipe) lineId: string,
		@Body() dto: UpdateEtaDateDto,
		@Session() session: UserSession
	) {
		return this.writeService.updateEtaDate(id, lineId, dto, session.user.id);
	}
}
