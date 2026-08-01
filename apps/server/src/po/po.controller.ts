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
import { CreateLocalPoDto } from './dto/create-local-po.dto';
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

	// get po for the shipments page
	@Get()
	@ApiOperation({ summary: 'Get all POs for the shipments page' })
	@RequirePermissions(PERMISSIONS.PO_VIEW)
	async getPosForShipmentsPage(@Session() session: UserSession) {
		return this.poService.getPosForShipmentsPage(session.user.id);
	}

	@Get('for-billing')
	@ApiOperation({ summary: 'Get all POs eligible to invoice against' })
	@RequirePermissions(PERMISSIONS.PO_VIEW)
	async getPosForBilling(@Session() session: UserSession) {
		return this.poService.getPosForBilling(session.user.id);
	}

	@Get(':requestId/suppliers')
	@ApiOperation({ summary: 'Get awarded suppliers for a request' })
	@RequirePermissions(PERMISSIONS.PO_VIEW)
	async getAwardedSuppliers(
		@Param('requestId') requestId: string,
		@Session() session: UserSession
	) {
		return this.poService.getAwardedSuppliers(requestId, session.user.id);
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

	@Post(':requestId/local-po')
	@ApiOperation({ summary: 'Create a local (manual) PO for a requisition' })
	@RequirePermissions(PERMISSIONS.PO_CREATE)
	async createLocalPo(
		@Param('requestId', ParseUUIDPipe) requestId: string,
		@Body() dto: CreateLocalPoDto,
		@Session() session: UserSession
	) {
		return this.poService.createLocalPurchaseOrder(
			requestId,
			session.user.id,
			dto.lineIds,
			dto.purchaseType
		);
	}

	@Get('requisition/:requisitionId')
	@ApiOperation({ summary: 'Get all POs for a requisition' })
	@RequirePermissions(PERMISSIONS.PO_VIEW)
	async getPosByRequisition(
		@Param('requisitionId', ParseUUIDPipe) requisitionId: string,
		@Session() session: UserSession
	) {
		return this.poService.getPosByRequisition(requisitionId, session.user.id);
	}

	@Get(':poId')
	@ApiOperation({ summary: 'Get a purchase order by ID' })
	@RequirePermissions(PERMISSIONS.PO_VIEW)
	async getPurchaseOrder(
		@Param('poId', ParseUUIDPipe) poId: string,
		@Session() session: UserSession
	) {
		return this.poService.getPurchaseOrder(poId, session.user.id);
	}

	@Patch(':poId')
	@ApiOperation({ summary: 'Update a purchase order' })
	@RequirePermissions(PERMISSIONS.PO_UPDATE)
	async updatePurchaseOrder(
		@Param('poId', ParseUUIDPipe) poId: string,
		@Body() dto: UpdatePoDto,
		@Session() session: UserSession
	) {
		return this.poService.updatePurchaseOrder(poId, session.user.id, dto);
	}

	@Patch(':poId/submit')
	@ApiOperation({ summary: 'Submit PO for Purchase Head sign-off' })
	@RequirePermissions(PERMISSIONS.PO_UPDATE)
	async submitForSignOff(
		@Param('poId', ParseUUIDPipe) poId: string,
		@Session() session: UserSession
	) {
		return this.poService.submitForSignOff(poId, session.user.id);
	}

	@Patch(':poId/resubmit')
	@ApiOperation({ summary: 'Resubmit returned PO to Purchase Head' })
	@RequirePermissions(PERMISSIONS.PO_UPDATE)
	async resubmitToPh(
		@Param('poId', ParseUUIDPipe) poId: string,
		@Session() session: UserSession
	) {
		return this.poService.resubmitToPh(poId, session.user.id);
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
		@Body() dto: ReturnPoDto,
		@Session() session: UserSession
	) {
		return this.poService.returnPo(poId, dto.reason, session.user.id);
	}

	@Patch(':poId/send')
	@ApiOperation({ summary: 'Send PO to supplier' })
	@RequirePermissions(PERMISSIONS.PO_UPDATE)
	async sendToSupplier(
		@Param('poId', ParseUUIDPipe) poId: string,
		@Session() session: UserSession
	) {
		return this.poService.sendToSupplier(poId, session.user.id);
	}

	@Delete(':poId')
	@ApiOperation({ summary: 'Delete PO' })
	@RequirePermissions(PERMISSIONS.PO_DELETE)
	async cancelPo(
		@Param('poId', ParseUUIDPipe) poId: string,
		@Session() session: UserSession
	) {
		return this.poService.cancelPo(poId, session.user.id);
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
