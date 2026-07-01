import { PortAndAirportType } from '@repo/db';
import { Transform, Type } from 'class-transformer';
import {
	IsArray,
	IsEnum,
	IsInt,
	IsOptional,
	IsString,
	IsUUID,
	Max,
	Min,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class PortsAndAirportsQueryDto {
	@Transform(({ value }) => {
		if (typeof value === 'string') return value.split(',').filter(Boolean);
		return Array.isArray(value) ? value : [];
	})
	@IsArray()
	@IsUUID('4', { each: true })
	@IsOptional()
	ids?: string[];

	@Transform(({ value }) =>
		Object.values(PortAndAirportType).includes(value) ? value : undefined
	)
	@IsEnum(PortAndAirportType)
	@IsOptional()
	type?: PortAndAirportType;

	@IsString()
	@IsOptional()
	@Trim()
	search?: string;

	@IsString()
	@IsOptional()
	@Trim()
	country?: string;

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
