import { PartialType } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
	IsArray,
	IsBoolean,
	IsNotEmpty,
	IsOptional,
	IsString,
	ValidateNested,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class ItemSiteDto {
	@IsString()
	@IsOptional()
	id?: string;

	@IsString()
	@IsNotEmpty()
	siteId: string;
}

export class CreateItemDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	name: string;

	@IsString()
	@IsOptional()
	@Trim()
	description?: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	uom: string;

	@IsString()
	@IsNotEmpty()
	categoryId: string;

	@IsString()
	@IsOptional()
	@Trim()
	hsCode?: string;

	@IsBoolean()
	@IsOptional()
	isActive?: boolean;

	@IsArray()
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => ItemSiteDto)
	sites?: ItemSiteDto[];
}

export class UpdateItemDto extends PartialType(CreateItemDto) {
	@IsArray()
	@IsOptional()
	@IsString({ each: true })
	deletedSiteIds?: string[];
}

export class RejectItemDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	reason: string;
}
