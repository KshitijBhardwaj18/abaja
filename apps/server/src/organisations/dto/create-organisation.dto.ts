import { PartialType } from '@nestjs/swagger';
import {
	IsArray,
	IsBoolean,
	IsEmail,
	IsNotEmpty,
	IsOptional,
	IsString,
} from 'class-validator';
import { EmptyToUndefined } from 'src/common/decorators/empty-to-undefined.decorator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateOrganisationDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	name: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	code: string;

	@IsString()
	@IsOptional()
	@Trim()
	isoFormNumber?: string;

	@IsString()
	@IsOptional()
	@Trim()
	address?: string;

	@IsBoolean()
	@IsOptional()
	isFMApprovalRequired?: boolean;

	@IsString()
	@IsOptional()
	factoryManagerId?: string;

	@IsString()
	@IsOptional()
	@Trim()
	vatNumber?: string;

	@IsString()
	@IsOptional()
	@Trim()
	taxNumber?: string;

	@IsString()
	@IsOptional()
	@Trim()
	phone?: string;

	@EmptyToUndefined()
	@IsEmail()
	@IsOptional()
	@Trim()
	email?: string;

	@IsString()
	@IsOptional()
	@Trim()
	website?: string;

	@IsString()
	@IsOptional()
	@Trim()
	vatSuspensionNo?: string;

	@IsString()
	@IsOptional()
	@Trim()
	customsCode?: string;

	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	categoryIds?: string[];

	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	deletedCategoryIds?: string[];
}

export class UpdateOrganisationDto extends PartialType(CreateOrganisationDto) {}
