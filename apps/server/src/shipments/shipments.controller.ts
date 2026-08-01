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
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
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
		@Res() res: Response,
		@Session() session: UserSession
	) {
		const { buffer, filename } = await this.exportService.exportShipments(
			query,
			session.user.id
		);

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
	async getShipments(
		@Query() query: ShipmentsQueryDto,
		@Session() session: UserSession
	) {
		return this.shipmentsService.getShipments(query, session.user.id);
	}

	@Get(':id/summary')
	@ApiOperation({ summary: 'Get shipment summary for header card' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	async getShipmentSummary(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.shipmentsService.getShipmentSummary(id, session.user.id);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get full shipment detail for form' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_VIEW)
	async getShipmentById(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.shipmentsService.getShipmentById(id, session.user.id);
	}

	@Post()
	@ApiOperation({ summary: 'Create a freight request' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_CREATE)
	async createShipment(
		@Body() dto: CreateShipmentDto,
		@Session() session: UserSession
	) {
		return this.shipmentsService.createShipment(dto, session.user.id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a freight request' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_UPDATE)
	async updateShipment(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateShipmentDto,
		@Session() session: UserSession
	) {
		return this.shipmentsService.updateShipment(id, dto, session.user.id);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a freight request' })
	@RequirePermissions(PERMISSIONS.SHIPMENTS_DELETE)
	async deleteShipment(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.shipmentsService.deleteShipment(id, session.user.id);
	}
}
