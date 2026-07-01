import { PartialType } from '@nestjs/swagger';
import {
	IsArray,
	IsBoolean,
	IsNotEmpty,
	IsOptional,
	IsString,
} from 'class-validator';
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
