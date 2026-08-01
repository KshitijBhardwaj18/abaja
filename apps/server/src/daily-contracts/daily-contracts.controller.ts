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
import { CreateDailyContractDto } from './dto/create-daily-contract.dto';
import { DailyContractsQueryDto } from './dto/daily-contracts-query.dto';
import { LogDailyContractItemDto } from './dto/log-daily-contract-item.dto';
import { UpdateDailyContractDto } from './dto/update-daily-contract.dto';
import { DailyContractsService } from './services/daily-contracts.service';
import { DailyContractsExportService } from './services/daily-contracts-export.service';

@ApiTags('Daily Contracts')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('daily-contracts')
export class DailyContractsController {
	constructor(
		private readonly dailyContractsService: DailyContractsService,
		private readonly exportService: DailyContractsExportService
	) {}

	@Get('export')
	@ApiOperation({ summary: 'Export daily contracts as Excel' })
	@RequirePermissions(PERMISSIONS.DAILY_CONTRACTS_EXPORT)
	async exportDailyContracts(
		@Query() query: DailyContractsQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.exportService.exportDailyContracts(query);
		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get daily contracts with pagination' })
	@RequirePermissions(PERMISSIONS.DAILY_CONTRACTS_VIEW)
	async getAll(@Query() query: DailyContractsQueryDto) {
		return this.dailyContractsService.getAll(query);
	}

	@Get(':id/summary')
	@ApiOperation({ summary: 'Get daily contract summary for header card' })
	@RequirePermissions(PERMISSIONS.DAILY_CONTRACTS_VIEW)
	async getSummary(@Param('id', ParseUUIDPipe) id: string) {
		return this.dailyContractsService.getSummary(id);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a daily contract by ID' })
	@RequirePermissions(PERMISSIONS.DAILY_CONTRACTS_VIEW)
	async getById(@Param('id', ParseUUIDPipe) id: string) {
		return this.dailyContractsService.getById(id);
	}

	@Post()
	@ApiOperation({ summary: 'Create a daily contract' })
	@RequirePermissions(PERMISSIONS.DAILY_CONTRACTS_CREATE)
	async create(
		@Session() session: UserSession,
		@Body() dto: CreateDailyContractDto
	) {
		return this.dailyContractsService.create(dto, session.user.id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a daily contract' })
	@RequirePermissions(PERMISSIONS.DAILY_CONTRACTS_UPDATE)
	async update(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateDailyContractDto
	) {
		return this.dailyContractsService.update(id, dto, session.user.id);
	}

	@Post(':id/items')
	@ApiOperation({ summary: 'Log an item against a daily contract' })
	@RequirePermissions(PERMISSIONS.DAILY_CONTRACTS_CREATE)
	async logItem(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: LogDailyContractItemDto
	) {
		return this.dailyContractsService.logItem(id, dto, session.user.id);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a daily contract' })
	@RequirePermissions(PERMISSIONS.DAILY_CONTRACTS_DELETE)
	async delete(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string
	) {
		return this.dailyContractsService.delete(id, session.user.id);
	}
}
