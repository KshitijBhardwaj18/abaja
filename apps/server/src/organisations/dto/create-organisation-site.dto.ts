import {
	ArrayMinSize,
	IsArray,
	IsBoolean,
	IsNotEmpty,
	IsOptional,
	IsString,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateOrganisationSiteDto {
	@IsArray()
	@IsString({ each: true })
	@ArrayMinSize(1, { message: 'At least one organisation is required' })
	organisationIds: string[];

	@IsString()
	@IsNotEmpty()
	@Trim()
	name: string;

	// Optional — if left blank, the backend auto-generates it from the site name.
	@IsString()
	@IsOptional()
	@Trim()
	code?: string;

	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class UpdateOrganisationSiteDto {
	@IsString()
	@IsOptional()
	@Trim()
	name?: string;

	@IsString()
	@IsOptional()
	@Trim()
	code?: string;

	@IsBoolean()
	@IsOptional()
	isActive?: boolean;

	@IsArray()
	@IsString({ each: true })
	@ArrayMinSize(1, { message: 'At least one organisation is required' })
	@IsOptional()
	organisationIds?: string[];
}
