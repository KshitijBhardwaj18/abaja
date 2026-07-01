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
import { CreateGrnDto } from './dto/create-grn.dto';
import { ReturnPoDto } from './dto/return-po.dto';
import { UpdatePoDto } from './dto/update-po.dto';
import { GrnService } from './services/grn.service';
import { PoService } from './services/po.service';

@ApiTags('PO')
@ApiCookieAuth()
@UseGuards(PermissionsGuard)
@Controller('po')
export class PoController {
	constructor(
		private readonly poService: PoService,
		private readonly grnService: GrnService
	) {}

	@Get(':requestId/suppliers')
	@ApiOperation({ summary: 'Get awarded suppliers for a request' })
	@RequirePermissions(PERMISSIONS.PO_VIEW)
	async getAwardedSuppliers(@Param('requestId') requestId: string) {
		return this.poService.getAwardedSuppliers(requestId);
	}

	@Post(':requestId/suppliers/:supplierId/po')
	@ApiOperation({ summary: 'Create a new PO for a supplier' })
	@RequirePermissions(PERMISSIONS.PO_CREATE)
	async createPo(
		@Param('requestId', ParseUUIDPipe) requestId: string,
		@Param('supplierId', ParseUUIDPipe) supplierId: string,
		@Session() session: UserSession
	) {
		return this.poService.createPurchaseOrder(
			requestId,
			supplierId,
			session.user.id
		);
	}

	@Get('requisition/:requisitionId')
	@ApiOperation({ summary: 'Get all POs for a requisition' })
	@RequirePermissions(PERMISSIONS.PO_VIEW)
	async getPosByRequisition(
		@Param('requisitionId', ParseUUIDPipe) requisitionId: string
	) {
		return this.poService.getPosByRequisition(requisitionId);
	}

	@Get(':poId')
	@ApiOperation({ summary: 'Get a purchase order by ID' })
	@RequirePermissions(PERMISSIONS.PO_VIEW)
	async getPurchaseOrder(@Param('poId', ParseUUIDPipe) poId: string) {
		return this.poService.getPurchaseOrder(poId);
	}

	@Patch(':poId')
	@ApiOperation({ summary: 'Update a purchase order' })
	@RequirePermissions(PERMISSIONS.PO_UPDATE)
	async updatePurchaseOrder(
		@Param('poId', ParseUUIDPipe) poId: string,
		@Body() dto: UpdatePoDto
	) {
		return this.poService.updatePurchaseOrder(poId, dto);
	}

	@Patch(':poId/submit')
	@ApiOperation({ summary: 'Submit PO for Purchase Head sign-off' })
	@RequirePermissions(PERMISSIONS.PO_UPDATE)
	async submitForSignOff(@Param('poId', ParseUUIDPipe) poId: string) {
		return this.poService.submitForSignOff(poId);
	}

	@Patch(':poId/resubmit')
	@ApiOperation({ summary: 'Resubmit returned PO to Purchase Head' })
	@RequirePermissions(PERMISSIONS.PO_UPDATE)
	async resubmitToPh(@Param('poId', ParseUUIDPipe) poId: string) {
		return this.poService.resubmitToPh(poId);
	}

	@Patch(':poId/approve')
	@ApiOperation({ summary: 'Approve PO (Purchase Head)' })
	@RequirePermissions(PERMISSIONS.PO_APPROVE)
	async approvePo(
		@Param('poId', ParseUUIDPipe) poId: string,
		@Session() session: UserSession
	) {
		return this.poService.approvePo(poId, session.user.id);
	}

	@Patch(':poId/return')
	@ApiOperation({ summary: 'Return PO to handler (Purchase Head)' })
	@RequirePermissions(PERMISSIONS.PO_REJECT)
	async returnPo(
		@Param('poId', ParseUUIDPipe) poId: string,
		@Body() dto: ReturnPoDto
	) {
		return this.poService.returnPo(poId, dto.reason);
	}

	@Patch(':poId/send')
	@ApiOperation({ summary: 'Send PO to supplier' })
	@RequirePermissions(PERMISSIONS.PO_UPDATE)
	async sendToSupplier(@Param('poId', ParseUUIDPipe) poId: string) {
		return this.poService.sendToSupplier(poId);
	}

	@Delete(':poId')
	@ApiOperation({ summary: 'Delete PO' })
	@RequirePermissions(PERMISSIONS.PO_DELETE)
	async cancelPo(@Param('poId', ParseUUIDPipe) poId: string) {
		return this.poService.cancelPo(poId);
	}

	@Post(':poId/grn')
	@ApiOperation({ summary: 'Record a GRN amendment for a PO' })
	@RequirePermissions(PERMISSIONS.GRN_CREATE)
	async createGrn(
		@Param('poId', ParseUUIDPipe) poId: string,
		@Body() dto: CreateGrnDto,
		@Session() session: UserSession
	) {
		return this.grnService.createGrn(poId, session.user.id, dto);
	}
}
