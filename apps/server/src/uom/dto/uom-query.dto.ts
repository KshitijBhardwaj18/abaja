import { Transform, Type } from 'class-transformer';
import {
	IsArray,
	IsInt,
	IsOptional,
	IsString,
	IsUUID,
	Max,
	Min,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class UomQueryDto {
	@Transform(({ value }) => {
		if (typeof value === 'string') return value.split(',').filter(Boolean);
		return Array.isArray(value) ? value : [];
	})
	@IsArray()
	@IsUUID('4', { each: true })
	@IsOptional()
	ids?: string[];

	@IsString()
	@IsOptional()
	@Trim()
	search?: string;

	@IsString()
	@IsOptional()
	@Trim()
	uomClass?: string;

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
