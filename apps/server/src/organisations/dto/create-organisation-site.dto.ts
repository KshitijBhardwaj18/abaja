import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateOrganisationSiteDto {
	@IsString()
	@IsNotEmpty()
	organisationId: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	name: string;

	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class UpdateOrganisationSiteDto {
	@IsString()
	@IsOptional()
	@Trim()
	name?: string;

	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}
