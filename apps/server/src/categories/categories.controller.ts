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
import { CategoriesQueryDto } from './dto/categories-query.dto';
import {
	CreateCategoryDto,
	UpdateCategoryDto,
} from './dto/create-category.dto';
import { CategoriesService } from './services/categories.service';
import { CategoriesExportService } from './services/categories-export.service';
import { CategoriesImportService } from './services/categories-import.service';

@ApiTags('Categories')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('categories')
export class CategoriesController {
	constructor(
		private readonly categoriesService: CategoriesService,
		private readonly exportService: CategoriesExportService,
		private readonly importService: CategoriesImportService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get category stats' })
	@RequirePermissions(PERMISSIONS.CATEGORIES_VIEW)
	async getStats() {
		return this.categoriesService.getStats();
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all categories' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllCategories() {
		return this.categoriesService.getAllCategories();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export categories as Excel' })
	@RequirePermissions(PERMISSIONS.CATEGORIES_EXPORT)
	async exportCategories(
		@Query() query: CategoriesQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.exportService.exportCategories(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get()
	@ApiOperation({ summary: 'Get categories with pagination' })
	@RequirePermissions(PERMISSIONS.CATEGORIES_VIEW)
	async getCategories(@Query() query: CategoriesQueryDto) {
		return this.categoriesService.getCategories(query);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new category' })
	@RequirePermissions(PERMISSIONS.CATEGORIES_CREATE)
	async createCategory(@Body() dto: CreateCategoryDto) {
		return this.categoriesService.createCategory(dto);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Import categories from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.CATEGORIES_IMPORT)
	async uploadCategories(@UploadedFile() file: Express.Multer.File) {
		if (!file) throw new BadRequestException('No file uploaded');
		return this.importService.uploadCategories(file);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get a category by ID' })
	@RequirePermissions(PERMISSIONS.CATEGORIES_VIEW)
	async getCategoryById(@Param('id', ParseUUIDPipe) id: string) {
		return this.categoriesService.getCategoryById(id);
	}

	@Patch(':id/toggle-active')
	@ApiOperation({ summary: 'Toggle category active status' })
	@RequirePermissions(PERMISSIONS.CATEGORIES_UPDATE)
	async toggleActive(@Param('id', ParseUUIDPipe) id: string) {
		return this.categoriesService.toggleActive(id);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update a category' })
	@RequirePermissions(PERMISSIONS.CATEGORIES_UPDATE)
	async updateCategory(
		@Param('id', ParseUUIDPipe) id: string,
		@Body() dto: UpdateCategoryDto
	) {
		return this.categoriesService.updateCategory(id, dto);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete a category' })
	@RequirePermissions(PERMISSIONS.CATEGORIES_DELETE)
	async removeCategory(@Param('id', ParseUUIDPipe) id: string) {
		return this.categoriesService.removeCategory(id);
	}
}
