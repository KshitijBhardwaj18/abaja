import {
	Body,
	Controller,
	Get,
	Param,
	ParseUUIDPipe,
	Post,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { CreateFreightPoDto } from './dto/create-freight-po.dto';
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
		@Body() dto: CreateFreightPoDto
	) {
		return this.freightPoService.createFreightPo(freightRequestId, dto);
	}

	@Get('detail/:id')
	@ApiOperation({ summary: 'Get a freight PO by ID' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	async getFreightPoById(@Param('id', ParseUUIDPipe) id: string) {
		return this.freightPoService.getFreightPoById(id);
	}
}
