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
	ApiBody,
	ApiConsumes,
	ApiCookieAuth,
	ApiOperation,
	ApiTags,
} from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import type { Response } from 'express';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import { CreateCurrencyDto } from './dto/create-currency.dto';
import { CurrencyQueryDto } from './dto/currency-query.dto';
import { UpdateCurrencyDto } from './dto/update-currency.dto';
import { CurrencyService } from './services/currency.service';
import { CurrencyExportService } from './services/currency-export.service';
import { CurrencyImportService } from './services/currency-import.service';

@ApiTags('Currency')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('currency')
export class CurrencyController {
	constructor(
		private readonly currencyService: CurrencyService,
		private readonly currencyImportService: CurrencyImportService,
		private readonly currencyExportService: CurrencyExportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get currency stats' })
	@RequirePermissions(PERMISSIONS.CURRENCY_VIEW)
	async getStats() {
		return this.currencyService.getStats();
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all currencies' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllCurrencies() {
		return await this.currencyService.getAllCurrencies();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export currencies as Excel' })
	@RequirePermissions(PERMISSIONS.CURRENCY_EXPORT)
	async exportCurrencies(
		@Query() query: CurrencyQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.currencyExportService.exportCurrencies(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get currencies with pagination' })
	@RequirePermissions(PERMISSIONS.CURRENCY_VIEW)
	async getCurrencies(@Query() query: CurrencyQueryDto) {
		return await this.currencyService.getCurrencies(query);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Upload currencies from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: {
				file: { type: 'string', format: 'binary' },
			},
		},
	})
	@RequirePermissions(PERMISSIONS.CURRENCY_IMPORT)
	async uploadCurrencies(@UploadedFile() file: Express.Multer.File) {
		if (!file) {
			throw new BadRequestException('No file uploaded');
		}
		return await this.currencyImportService.uploadCurrencies(file);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new currency' })
	@RequirePermissions(PERMISSIONS.CURRENCY_CREATE)
	async createCurrency(@Body() createCurrencyDto: CreateCurrencyDto) {
		return await this.currencyService.createCurrency(createCurrencyDto);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a currency by ID' })
	@RequirePermissions(PERMISSIONS.CURRENCY_VIEW)
	async getCurrencyById(@Param('id', ParseUUIDPipe) id: string) {
		return this.currencyService.getCurrencyById(id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a currency' })
	@RequirePermissions(PERMISSIONS.CURRENCY_UPDATE)
	async updateCurrency(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() updateCurrencyDto: UpdateCurrencyDto
	) {
		return await this.currencyService.updateCurrency(id, updateCurrencyDto);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a currency' })
	@RequirePermissions(PERMISSIONS.CURRENCY_DELETE)
	async deleteCurrency(@Param('id', ParseUUIDPipe) id: string) {
		return this.currencyService.deleteCurrency(id);
	}
}
