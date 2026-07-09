import {
	Body,
	Controller,
	Delete,
	Get,
	Param,
	ParseUUIDPipe,
	Patch,
	Post,
	Query,
	Res,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import type { Response } from 'express';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import {
	CreateShipmentDto,
	UpdateShipmentDto,
} from './dto/create-shipment.dto';
import { ShipmentsQueryDto } from './dto/shipments-query.dto';
import { ShipmentsService } from './services/shipments.service';
import { ShipmentsExportService } from './services/shipments-export.service';

@ApiTags('Shipments')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('shipments')
export class ShipmentsController {
	constructor(
		private readonly shipmentsService: ShipmentsService,
		private readonly exportService: ShipmentsExportService
	) {}

	@Get('export')
	@ApiOperation({ summary: 'Export shipments as Excel' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_EXPORT)
	async exportShipments(
		@Query() query: ShipmentsQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.exportService.exportShipments(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get shipments with pagination' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	async getShipments(@Query() query: ShipmentsQueryDto) {
		return this.shipmentsService.getShipments(query);
	}

	@Get(':id/summary')
	@ApiOperation({ summary: 'Get shipment summary for header card' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	async getShipmentSummary(@Param('id', ParseUUIDPipe) id: string) {
		return this.shipmentsService.getShipmentSummary(id);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get full shipment detail for form' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	async getShipmentById(@Param('id', ParseUUIDPipe) id: string) {
		return this.shipmentsService.getShipmentById(id);
	}

	@Post()
	@ApiOperation({ summary: 'Create a freight request' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_CREATE)
	async createShipment(@Body() dto: CreateShipmentDto) {
		return this.shipmentsService.createShipment(dto);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a freight request' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	async updateShipment(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateShipmentDto
	) {
		return this.shipmentsService.updateShipment(id, dto);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a freight request' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_DELETE)
	async deleteShipment(@Param('id', ParseUUIDPipe) id: string) {
		return this.shipmentsService.deleteShipment(id);
	}
}
