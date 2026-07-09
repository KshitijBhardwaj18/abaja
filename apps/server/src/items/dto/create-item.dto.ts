import { PartialType } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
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

	// Optional — if left blank, the backend auto-generates it (ITM0001/SVC0001).
	// If provided, it's used as-is (after trim/uppercase) instead.
	@IsString()
	@IsOptional()
	@Trim()
	@Transform(({ value }) =>
		typeof value === 'string' ? value.toUpperCase() : value
	)
	code?: string;

	@IsString()
	@IsOptional()
	@Trim()
	description?: string;

	@IsString()
	@IsOptional()
	@Trim()
	uom?: string;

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
