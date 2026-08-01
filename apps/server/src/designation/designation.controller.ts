import {
	Body,
	Controller,
	Get,
	Param,
	Post,
	Put,
	Query,
	UseGuards,
} from '@nestjs/common';
import { ApiCookieAuth, ApiOperation, ApiTags } from '@nestjs/swagger';
import { PERMISSIONS } from '@repo/constants';
import { RequirePermissions } from 'src/common/decorators/permissions.decorator';
import { PermissionsGuard } from '../common/guards/permissions.guard';
import {
	CreateDesignationDto,
	DesignationsQueryDto,
	UpdateDesignationDto,
} from './dto';
import { DesignationService } from './services/designation.service';

@Controller('designation')
@ApiTags('Designation')
@ApiCookieAuth()
@UseGuards(PermissionsGuard)
export class DesignationController {
	constructor(private readonly designationService: DesignationService) {}

	@Get('all')
	@ApiOperation({ summary: 'Get all designations' })
	@RequirePermissions(PERMISSIONS.MASTER_DATA_VIEW_ALL)
	async getAllDesignations() {
		return this.designationService.getAllDesignations();
	}

	@Get()
	@ApiOperation({ summary: 'Get designations with pagination' })
	@RequirePermissions(PERMISSIONS.DESIGNATIONS_VIEW)
	async getDesignations(@Query() query: DesignationsQueryDto) {
		return this.designationService.getDesignations(query);
	}

	@Post()
	@ApiOperation({ summary: 'Create a new designation' })
	@RequirePermissions(PERMISSIONS.DESIGNATIONS_CREATE)
	async createDesignation(@Body() createDesignationDto: CreateDesignationDto) {
		return this.designationService.createDesignation(createDesignationDto);
	}

	@Put(':designationId')
	@ApiOperation({ summary: 'Update a designation' })
	@RequirePermissions(PERMISSIONS.DESIGNATIONS_UPDATE)
	async updateDesignation(
		@Param('designationId') designationId: string,
		@Body() updateDesignationDto: UpdateDesignationDto
	) {
		return this.designationService.updateDesignation(
			designationId,
			updateDesignationDto
		);
	}
}
