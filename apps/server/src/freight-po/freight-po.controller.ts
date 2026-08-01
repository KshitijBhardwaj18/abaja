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
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { CreateFreightPoDto } from './dto/create-freight-po.dto';
import { ReturnFreightPoDto } from './dto/return-freight-po.dto';
import { SaveFreightPoDto } from './dto/save-freight-po.dto';
import { FreightPoService } from './services/freight-po.service';

@ApiTags('Freight PO')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('freight-po')
export class FreightPoController {
	constructor(private readonly freightPoService: FreightPoService) {}

	@Get(':freightRequestId')
	@ApiOperation({ summary: 'Get freight POs for a freight request' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	async getFreightPos(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string
	) {
		return this.freightPoService.getFreightPos(freightRequestId);
	}

	@Post(':freightRequestId')
	@ApiOperation({ summary: 'Create a freight PO' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	async createFreightPo(
		@Param('freightRequestId', ParseUUIDPipe) freightRequestId: string,
		@Body() dto: CreateFreightPoDto,
		@Session() session: UserSession
	) {
		return this.freightPoService.createFreightPo(
			freightRequestId,
			dto,
			session.user.id
		);
	}

	@Get('detail/:id')
	@ApiOperation({ summary: 'Get a freight PO by ID' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	async getFreightPoById(@Param('id', ParseUUIDPipe) id: string) {
		return this.freightPoService.getFreightPoById(id);
	}

	@Patch('detail/:id')
	@ApiOperation({ summary: 'Save freight PO form data' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	async saveFreightPo(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: SaveFreightPoDto,
		@Session() session: UserSession
	) {
		return this.freightPoService.saveFreightPo(id, dto, session.user.id);
	}

	@Post(':id/submit')
	@ApiOperation({ summary: 'Submit freight PO for approval' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	async submitForApproval(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.freightPoService.submitForApproval(id, session.user.id);
	}

	@Post(':id/resubmit')
	@ApiOperation({ summary: 'Resubmit freight PO after revision' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	async resubmitToApprover(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.freightPoService.resubmitToApprover(id, session.user.id);
	}

	@Post(':id/approve')
	@ApiOperation({ summary: 'Approve freight PO' })
	@RequirePermissions(PERMISSIONS.PO_APPROVE)
	async approve(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.freightPoService.approve(id, session.user.id);
	}

	@Post(':id/return')
	@ApiOperation({ summary: 'Return freight PO for revision' })
	@RequirePermissions(PERMISSIONS.PO_REJECT)
	async returnForRevision(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: ReturnFreightPoDto,
		@Session() session: UserSession
	) {
		return this.freightPoService.returnForRevision(
			id,
			dto.reason,
			session.user.id
		);
	}

	@Post(':id/send')
	@ApiOperation({ summary: 'Send freight PO to supplier' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	async sendToSupplier(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.freightPoService.sendToSupplier(id, session.user.id);
	}

	@Post(':id/acknowledge')
	@ApiOperation({ summary: 'Acknowledge freight PO' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	async acknowledge(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.freightPoService.acknowledge(id, session.user.id);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Cancel freight PO' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	async cancelPo(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.freightPoService.cancelPo(id, session.user.id);
	}

	@Delete(':id/remove')
	@ApiOperation({ summary: 'Permanently remove a cancelled freight PO' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	async deletePo(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.freightPoService.deletePo(id, session.user.id);
	}
}
