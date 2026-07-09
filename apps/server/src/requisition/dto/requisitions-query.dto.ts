import { ApiProperty } from '@nestjs/swagger';
import { RequisitionStatus } from '@repo/db';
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

export class RequisitionsQueryDto {
	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	@Trim()
	search?: string;

	@ApiProperty({ required: false, type: [String] })
	@IsArray()
	@IsUUID('4', { each: true })
	@IsOptional()
	@Transform(({ value }) =>
		typeof value === 'string' ? value.split(',') : value
	)
	ids?: string[];

	@ApiProperty({ enum: RequisitionStatus, required: false })
	@IsEnum(RequisitionStatus)
	@IsOptional()
	status?: RequisitionStatus;

	@ApiProperty({ required: false, default: 1 })
	@Type(() => Number)
	@IsInt()
	@Min(1)
	@IsOptional()
	page: number = 1;

	@ApiProperty({ required: false, default: 10 })
	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(100)
	@IsOptional()
	limit: number = 10;
}
