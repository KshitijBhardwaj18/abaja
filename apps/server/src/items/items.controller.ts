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
	CreateItemDto,
	RejectItemDto,
	UpdateItemDto,
} from './dto/create-item.dto';
import { AllItemsQueryDto, ItemsQueryDto } from './dto/items-query.dto';
import { ItemsService } from './services/items.service';
import { ItemsExportService } from './services/items-export.service';

@ApiTags('Items')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('items')
export class ItemsController {
	constructor(
		private readonly itemsService: ItemsService,
		private readonly exportService: ItemsExportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get item stats' })
	@RequirePermissions(PERMISSIONS.ITEMS_VIEW)
	async getStats(@Query() query: AllItemsQueryDto) {
		return this.itemsService.getStats(query.type);
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all items (optionally filtered by type)' })
	@RequirePermissions(PERMISSIONS.ITEMS_VIEW)
	async getAllItems(@Query() query: AllItemsQueryDto) {
		return this.itemsService.getAllItems(query);
	}

	@Get('export')
	@ApiOperation({ summary: 'Export items as Excel' })
	@RequirePermissions(PERMISSIONS.ITEMS_EXPORT)
	async exportItems(@Query() query: ItemsQueryDto, @Res() res: Response) {
		const { buffer, filename } = await this.exportService.exportItems(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get items with pagination' })
	@RequirePermissions(PERMISSIONS.ITEMS_VIEW)
	async getItems(@Query() query: ItemsQueryDto) {
		return this.itemsService.getItems(query);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get an item or service by ID' })
	@RequirePermissions(PERMISSIONS.ITEMS_VIEW)
	async getItem(@Param('id', ParseUUIDPipe) id: string) {
		return this.itemsService.getItem(id);
	}

	@Post('items')
	@ApiOperation({ summary: 'Create a new item' })
	@RequirePermissions(PERMISSIONS.ITEMS_CREATE)
	async createItem(
		@Body() dto: CreateItemDto,
		@Session() session: UserSession
	) {
		return this.itemsService.createItem(dto, 'ITEM', session.user.id);
	}

	@Post('services')
	@ApiOperation({ summary: 'Create a new service' })
	@RequirePermissions(PERMISSIONS.ITEMS_CREATE)
	async createService(
		@Body() dto: CreateItemDto,
		@Session() session: UserSession
	) {
		return this.itemsService.createItem(dto, 'SERVICE', session.user.id);
	}

	@Patch(':id/toggle-active')
	@ApiOperation({ summary: 'Toggle item/service active status' })
	@RequirePermissions(PERMISSIONS.ITEMS_UPDATE)
	async toggleActive(@Param('id', ParseUUIDPipe) id: string) {
		return this.itemsService.toggleActive(id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update an item or service' })
	@RequirePermissions(PERMISSIONS.ITEMS_UPDATE)
	async updateItem(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateItemDto
	) {
		return this.itemsService.updateItem(id, dto);
	}

	@Patch(':id/approve')
	@ApiOperation({ summary: 'Approve an item or service' })
	@RequirePermissions(PERMISSIONS.ITEMS_APPROVE)
	async approveItem(
		@Param('id', ParseUUIDPipe) id: string,
		@Session() session: UserSession
	) {
		return this.itemsService.approveItem(id, session.user.id);
	}

	@Patch(':id/reject')
	@ApiOperation({ summary: 'Reject an item or service' })
	@RequirePermissions(PERMISSIONS.ITEMS_REJECT)
	async rejectItem(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: RejectItemDto,
		@Session() session: UserSession
	) {
		return this.itemsService.rejectItem(id, dto.reason, session.user.id);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete an item or service' })
	@RequirePermissions(PERMISSIONS.ITEMS_DELETE)
	async removeItem(@Param('id', ParseUUIDPipe) id: string) {
		return this.itemsService.removeItem(id);
	}
}
