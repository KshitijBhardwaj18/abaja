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

export class ShipmentsQueryDto {
	@IsArray()
	@IsUUID('4', { each: true })
	@IsOptional()
	@Transform(({ value }) =>
		typeof value === 'string' ? value.split(',') : value
	)
	ids?: string[];

	@IsString()
	@IsOptional()
	@Trim()
	search?: string;

	@IsString()
	@IsOptional()
	@Trim()
	status?: string;

	@IsString()
	@IsOptional()
	@Trim()
	modeOfTransport?: string;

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
	limit: number = 10;
}
