import {
	BadRequestException,
	Body,
	Controller,
	Delete,
	Get,
	Param,
	Patch,
	Post,
	Query,
	Res,
	Session,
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
import { UserSession } from '@thallesp/nestjs-better-auth';
import type { Response } from 'express';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from 'src/common/guards/permissions.guard';
import {
	CreateOrganisationDto,
	UpdateOrganisationDto,
} from './dto/create-organisation.dto';
import {
	CreateOrganisationSiteDto,
	UpdateOrganisationSiteDto,
} from './dto/create-organisation-site.dto';
import { OrganisationSitesQueryDto } from './dto/organisation-sites-query.dto';
import { OrganisationsQueryDto } from './dto/organisations-query.dto';
import { OrganisationSitesService } from './services/organisation-sites.service';
import { OrganisationsService } from './services/organisations.service';
import { OrganisationsExportService } from './services/organisations-export.service';
import { OrganisationsImportService } from './services/organisations-import.service';
import { SitesExportService } from './services/sites-export.service';
import { SitesImportService } from './services/sites-import.service';

@ApiTags('Organisations')
@UseGuards(PermissionsGuard)
@ApiCookieAuth()
@Controller('organisations')
export class OrganisationsController {
	constructor(
		private readonly organisationsService: OrganisationsService,
		private readonly exportService: OrganisationsExportService,
		private readonly importService: OrganisationsImportService,
		private readonly sitesExportService: SitesExportService,
		private readonly sitesImportService: SitesImportService,
		private readonly sitesService: OrganisationSitesService
	) {}

	@Get('stats')
	@ApiOperation({ summary: 'Get organisation stats' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_VIEW)
	async getStats(@Session() session: UserSession) {
		return this.organisationsService.getStats(session.user.id);
	}

	@Get('all')
	@ApiOperation({ summary: 'Get all organisations' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllOrganisations() {
		return this.organisationsService.getAllOrganisations();
	}

	@Get('export')
	@ApiOperation({ summary: 'Export organisations as Excel' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_EXPORT)
	async exportOrganisations(
		@Query() query: OrganisationsQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.exportService.exportOrganisations(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Get('sites/export')
	@ApiOperation({ summary: 'Export sites as Excel' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_EXPORT)
	async exportSites(
		@Query() query: OrganisationSitesQueryDto,
		@Res() res: Response
	) {
		const { buffer, filename } =
			await this.sitesExportService.exportSites(query);

		res.set({
			'Content-Type':
				'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			'Content-Disposition': `attachment; filename="${filename}"`,
			'Content-Length': buffer.length,
		});
		res.end(buffer);
	}

	@Post('sites/upload')
	@ApiOperation({ summary: 'Import sites from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_IMPORT)
	async uploadSites(@UploadedFile() file: Express.Multer.File) {
		if (!file) throw new BadRequestException('No file uploaded');
		return this.sitesImportService.uploadSites(file);
	}

	@Get('sites/all')
	@ApiOperation({ summary: 'Get all sites' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllSites() {
		return this.sitesService.getAllSites();
	}

	@Get('sites')
	@ApiOperation({ summary: 'Get sites with pagination' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_VIEW)
	async getSites(
		@Query() query: OrganisationSitesQueryDto,
		@Session() session: UserSession
	) {
		return this.sitesService.getSites(query, session.user.id);
	}

	@Get('sites/:siteId')
	@ApiOperation({ summary: 'Get a site by ID' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_VIEW)
	async getSiteById(@Param('siteId') siteId: string) {
		return this.sitesService.getSiteById(siteId);
	}

	@Post('sites')
	@ApiOperation({ summary: 'Create a new site' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_CREATE)
	async createSite(@Body() dto: CreateOrganisationSiteDto) {
		return this.sitesService.createSite(dto);
	}

	@Patch('sites/:siteId')
	@ApiOperation({ summary: 'Update a site' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_UPDATE)
	async updateSite(
		@Param('siteId') siteId: string,
		@Body() dto: UpdateOrganisationSiteDto
	) {
		return this.sitesService.updateSite(siteId, dto);
	}

	@Patch('sites/:siteId/toggle-active')
	@ApiOperation({ summary: 'Toggle site active status' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_UPDATE)
	async toggleSiteActive(@Param('siteId') siteId: string) {
		return this.sitesService.toggleActive(siteId);
	}

	@Delete('sites/:siteId')
	@ApiOperation({ summary: 'Delete a site' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_DELETE)
	async removeSite(@Param('siteId') siteId: string) {
		return this.sitesService.removeSite(siteId);
	}

	@Get()
	@ApiOperation({ summary: 'Get organisations with pagination' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_VIEW)
	async getOrganisations(
		@Query() query: OrganisationsQueryDto,
		@Session() session: UserSession
	) {
		return this.organisationsService.getOrganisations(query, session.user.id);
	}

	@Get(':id')
	@ApiOperation({ summary: 'Get an organisation by ID' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_VIEW)
	async getOrganisationById(@Param('id') id: string) {
		return this.organisationsService.getOrganisationById(id);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new organisation' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_CREATE)
	async createOrganisation(@Body() dto: CreateOrganisationDto) {
		return this.organisationsService.createOrganisation(dto);
	}

	@Post('upload')
	@ApiOperation({ summary: 'Import organisations from CSV/Excel' })
	@UseInterceptors(FileInterceptor('file'))
	@ApiConsumes('multipart/form-data')
	@ApiBody({
		schema: {
			type: 'object',
			properties: { file: { type: 'string', format: 'binary' } },
		},
	})
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_IMPORT)
	async uploadOrganisations(@UploadedFile() file: Express.Multer.File) {
		if (!file) throw new BadRequestException('No file uploaded');
		return this.importService.uploadOrganisations(file);
	}

	@Patch(':id')
	@ApiOperation({ summary: 'Update an organisation' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_UPDATE)
	async updateOrganisation(
		@Param('id') id: string,
		@Body() dto: UpdateOrganisationDto
	) {
		return this.organisationsService.updateOrganisation(id, dto);
	}

	@Patch(':id/toggle-active')
	@ApiOperation({ summary: 'Toggle organisation active status' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_UPDATE)
	async toggleOrgActive(@Param('id') id: string) {
		return this.organisationsService.toggleActive(id);
	}

	@Delete(':id')
	@ApiOperation({ summary: 'Delete an organisation' })
	@RequirePermissions(PERMISSIONS.ORGANISATIONS_DELETE)
	async removeOrganisation(@Param('id') id: string) {
		return this.organisationsService.removeOrganisation(id);
	}
}
