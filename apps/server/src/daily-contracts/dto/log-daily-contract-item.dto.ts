import { PurchaseType } from '@repo/db';
import { Type } from 'class-transformer';
import {
	IsArray,
	IsEnum,
	IsInt,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	Min,
	ValidateNested,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class DailyContractItemVehicleDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	vehicleType: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	vehicleNumber: string;

	@IsString()
	@IsOptional()
	@Trim()
	tripNumber?: string;

	@IsInt()
	@Min(0)
	quantity: number;

	@IsString()
	@IsNotEmpty()
	@Trim()
	uom: string;

	@IsNumber()
	@Min(0)
	rate: number;

	@IsNumber()
	@Min(0)
	amount: number;
}

export class LogDailyContractItemDto {
	@IsUUID()
	@IsNotEmpty()
	itemId: string;

	@IsString()
	@IsNotEmpty()
	@IsEnum(PurchaseType)
	purchaseType: PurchaseType;

	@IsInt()
	@Min(0)
	quantity: number;

	@IsString()
	@IsNotEmpty()
	@Trim()
	uom: string;

	@IsNumber()
	@Min(0)
	@Type(() => Number)
	unitPrice: number;

	@IsNumber()
	@Min(0)
	@Type(() => Number)
	vat: number;

	@IsNumber()
	@Min(0)
	@Type(() => Number)
	totalPrice: number;

	@IsString()
	@IsOptional()
	@Trim()
	currency?: string;

	@IsNumber()
	@IsOptional()
	@Type(() => Number)
	exchangeRate?: number;

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => DailyContractItemVehicleDto)
	@IsOptional()
	vehicles?: DailyContractItemVehicleDto[];
}
