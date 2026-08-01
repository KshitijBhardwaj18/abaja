import {
	BadRequestException,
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
	UploadedFile,
	UseGuards,
	UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import {
	ApiConsumes,
	ApiCookieAuth,
	ApiOperation,
	ApiTags,
} from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { Session, UserSession } from '@thallesp/nestjs-better-auth';
import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import type { Response } from 'express';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { CashPurchasesQueryDto } from './dto/cash-purchases-query.dto';
import { CreateCashPurchaseDto } from './dto/create-cash-purchase.dto';
import { UpdateCashPurchaseDto } from './dto/update-cash-purchase.dto';
import { CashPurchasesService } from './services/cash-purchases.service';
import { CashPurchasesExportService } from './services/cash-purchases-export.service';

const FILE_SIZE_LIMIT = 10_000_000; // 10 MB

@ApiTags('Cash Purchases')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('cash-purchases')
export class CashPurchasesController {
	constructor(
		private readonly cashPurchasesService: CashPurchasesService,
		private readonly exportService: CashPurchasesExportService
	) {}

	@Get('export')
	@ApiOperation({ summary: 'Export cash purchases as Excel' })
	@RequirePermissions(PERMISSIONS.CASH_PURCHASES_EXPORT)
	async exportCashPurchases(
		@Query() query: CashPurchasesQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.exportService.exportCashPurchases(query);
		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get cash purchases with pagination' })
	@RequirePermissions(PERMISSIONS.CASH_PURCHASES_VIEW)
	async getAll(@Query() query: CashPurchasesQueryDto) {
		return this.cashPurchasesService.getAll(query);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a cash purchase by ID' })
	@RequirePermissions(PERMISSIONS.CASH_PURCHASES_VIEW)
	async getById(@Param('id', ParseUUIDPipe) id: string) {
		return this.cashPurchasesService.getById(id);
	}

	@Post()
	@ApiOperation({ summary: 'Create a cash purchase' })
	@ApiConsumes('multipart/form-data')
	@RequirePermissions(PERMISSIONS.CASH_PURCHASES_CREATE)
	@UseInterceptors(
		FileInterceptor('receipt', { limits: { fileSize: FILE_SIZE_LIMIT } })
	)
	async create(
		@Session() session: UserSession,
		@Body('data') rawData: string,
		@UploadedFile() receipt?: Express.Multer.File
	) {
		const dto = await this.parseAndValidate(CreateCashPurchaseDto, rawData);
		return this.cashPurchasesService.create(dto, session.user.id, receipt);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a cash purchase' })
	@ApiConsumes('multipart/form-data')
	@RequirePermissions(PERMISSIONS.CASH_PURCHASES_UPDATE)
	@UseInterceptors(
		FileInterceptor('receipt', { limits: { fileSize: FILE_SIZE_LIMIT } })
	)
	async update(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string,
		@Body('data') rawData: string,
		@UploadedFile() receipt?: Express.Multer.File
	) {
		const dto = await this.parseAndValidate(UpdateCashPurchaseDto, rawData);
		return this.cashPurchasesService.update(id, dto, session.user.id, receipt);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a cash purchase' })
	@RequirePermissions(PERMISSIONS.CASH_PURCHASES_DELETE)
	async delete(
		@Session() session: UserSession,
		@Param('id', ParseUUIDPipe) id: string
	) {
		return this.cashPurchasesService.delete(id, session.user.id);
	}

	private async parseAndValidate<T extends object>(
		DtoClass: new () => T,
		raw: string
	): Promise<T> {
		if (!raw) {
			throw new BadRequestException('Missing "data" field in form data');
		}

		let parsed: unknown;
		try {
			parsed = JSON.parse(raw);
		} catch {
			throw new BadRequestException('"data" field must be valid JSON');
		}

		const dto = plainToInstance(DtoClass, parsed);
		const errors = await validate(dto, {
			whitelist: true,
			forbidNonWhitelisted: true,
		});
		if (errors.length > 0) {
			const messages = errors
				.map((e) => Object.values(e.constraints ?? {}).join(', '))
				.join('; ');
			throw new BadRequestException(messages);
		}

		return dto;
	}
}
