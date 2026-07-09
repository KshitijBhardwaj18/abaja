import { Transform } from 'class-transformer';
import {
	IsInt,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
} from 'class-validator';

const NullToUndefined = () =>
	Transform(({ value }) => (value === null ? undefined : value));

export class CargoItemDto {
	@IsUUID()
	@IsOptional()
	id?: string;

	@IsUUID()
	poLineItemId: string;

	@IsString()
	@IsNotEmpty()
	description: string;

	@IsNumber()
	quantity: number;

	@IsString()
	@IsOptional()
	@NullToUndefined()
	uom?: string;

	@IsInt()
	@IsOptional()
	@NullToUndefined()
	packages?: number;

	@IsString()
	@IsOptional()
	@NullToUndefined()
	packageType?: string;

	@IsNumber()
	@IsOptional()
	@NullToUndefined()
	lengthCm?: number;

	@IsNumber()
	@IsOptional()
	@NullToUndefined()
	breadthCm?: number;

	@IsNumber()
	@IsOptional()
	@NullToUndefined()
	heightCm?: number;

	@IsNumber()
	@IsOptional()
	@NullToUndefined()
	grossWeightKg?: number;

	@IsNumber()
	@IsOptional()
	@NullToUndefined()
	netWeightKg?: number;
}
