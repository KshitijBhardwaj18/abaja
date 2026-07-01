import { ItemStatus, ItemType } from '@repo/db';
import { Transform, Type } from 'class-transformer';
import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsInt,
	IsOptional,
	IsString,
	IsUUID,
	Max,
	Min,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class ItemsQueryDto {
	@Transform(({ value }) => {
		if (typeof value === 'string') return value.split(',').filter(Boolean);
		return Array.isArray(value) ? value : [];
	})
	@IsArray()
	@IsUUID('4', { each: true })
	@IsOptional()
	ids?: string[];

	@IsEnum(ItemType)
	@IsOptional()
	type?: ItemType;

	@IsString()
	@IsOptional()
	@Trim()
	search?: string;

	@IsString()
	@IsOptional()
	categoryId?: string;

	@IsEnum(ItemStatus)
	@IsOptional()
	status?: ItemStatus;

	@Type(() => Number)
	@IsInt()
	@Min(1)
	@IsOptional()
	page: number = 1;

	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(100)
	@IsOptional()
	limit: number = 20;
}

export class AllItemsQueryDto {
	@IsEnum(ItemType)
	@IsOptional()
	type?: ItemType;

	@Transform(({ value }) => value === 'true' || value === true)
	@IsBoolean()
	@IsOptional()
	unapproved: boolean = false;
}
