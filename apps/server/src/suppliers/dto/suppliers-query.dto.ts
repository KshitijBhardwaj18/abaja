import { OnboardingStatus, SupplierStatus, SupplierType } from '@repo/db';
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

export class SuppliersQueryDto {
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

	@IsEnum(OnboardingStatus)
	@IsOptional()
	status?: OnboardingStatus;

	@IsEnum(SupplierStatus)
	@IsOptional()
	supplierStatus?: SupplierStatus;

	@IsString()
	@IsOptional()
	country?: string;

	@IsString()
	@IsOptional()
	categoryId?: string;

	@IsEnum(SupplierType)
	@IsOptional()
	type?: SupplierType;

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
