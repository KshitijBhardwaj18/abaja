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
import { CreatePayTermDto } from './dto/create-pay-term.dto';
import { PayTermsQueryDto } from './dto/pay-terms-query.dto';
import { UpdatePayTermDto } from './dto/update-pay-term.dto';
import { PayTermsService } from './services/pay-terms.service';
import { PayTermsExportService } from './services/pay-terms-export.service';
import { PayTermsImportService } from './services/pay-terms-import.service';

@ApiTags('Payment Terms')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('pay-terms')
export class PayTermsController {
	constructor(
		private readonly payTermsService: PayTermsService,
		private readonly importService: PayTermsImportService,
		private readonly exportService: PayTermsExportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get payment term stats' })
	@RequirePermissions(PERMISSIONS.PAY_TERMS_VIEW)
	async getStats() {
		return this.payTermsService.getStats();
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all payment terms' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllPayTerms() {
		return this.payTermsService.getAllPayTerms();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export payment terms as Excel' })
	@RequirePermissions(PERMISSIONS.PAY_TERMS_EXPORT)
	async exportPayTerms(@Query() query: PayTermsQueryDto, @Res() res: Response) {
		const { buffer, filename } = await this.exportService.exportPayTerms(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get payment terms with pagination' })
	@RequirePermissions(PERMISSIONS.PAY_TERMS_VIEW)
	async getPayTerms(@Query() query: PayTermsQueryDto) {
		return this.payTermsService.getPayTerms(query);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a payment term by ID' })
	@RequirePermissions(PERMISSIONS.PAY_TERMS_VIEW)
	async getPayTermById(@Param('id', ParseUUIDPipe) id: string) {
		return this.payTermsService.getPayTermById(id);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Import payment terms from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.PAY_TERMS_IMPORT)
	async uploadPayTerms(@UploadedFile() file: Express.Multer.File) {
		if (!file) {
			throw new BadRequestException('No file uploaded');
		}
		return this.importService.upload(file);
	}

	@Post()
	@ApiOperation({ summary: 'Create a payment term' })
	@RequirePermissions(PERMISSIONS.PAY_TERMS_CREATE)
	async createPayTerm(@Body() dto: CreatePayTermDto) {
		return this.payTermsService.createPayTerm(dto);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a payment term' })
	@RequirePermissions(PERMISSIONS.PAY_TERMS_UPDATE)
	async updatePayTerm(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdatePayTermDto
	) {
		return this.payTermsService.updatePayTerm(id, dto);
	}

	@Patch(':id/toggle-active')
	@ApiOperation({ summary: 'Toggle payment term active status' })
	@RequirePermissions(PERMISSIONS.PAY_TERMS_UPDATE)
	async toggleActive(@Param('id', ParseUUIDPipe) id: string) {
		return this.payTermsService.toggleActive(id);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a payment term' })
	@RequirePermissions(PERMISSIONS.PAY_TERMS_DELETE)
	async deletePayTerm(@Param('id', ParseUUIDPipe) id: string) {
		return this.payTermsService.deletePayTerm(id);
	}
}
