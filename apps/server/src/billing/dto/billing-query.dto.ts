import { Transform, Type } from 'class-transformer';
import {
	IsArray,
	IsInt,
	IsISO8601,
	IsOptional,
	IsString,
	IsUUID,
	Max,
	Min,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class BillingQueryDto {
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

	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	@Transform(({ value }) =>
		typeof value === 'string' ? value.split(',') : value
	)
	status?: string[];

	@IsArray()
	@IsUUID('4', { each: true })
	@IsOptional()
	@Transform(({ value }) =>
		typeof value === 'string' ? value.split(',') : value
	)
	supplierId?: string[];

	@IsUUID()
	@IsOptional()
	purchaseOrderId?: string;

	@IsISO8601()
	@IsOptional()
	dateFrom?: string;

	@IsISO8601()
	@IsOptional()
	dateTo?: string;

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
