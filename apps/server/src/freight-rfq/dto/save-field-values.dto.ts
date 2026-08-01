import { Type } from 'class-transformer';
import {
	IsArray,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from 'class-validator';

export class FieldValueDto {
	@IsUUID('4')
	fieldId: string;

	@IsNumber()
	@IsOptional()
	numericValue?: number | null;
}

export class SaveFieldValuesDto {
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => FieldValueDto)
	values: FieldValueDto[];

	@IsString()
	@IsOptional()
	incoterm?: string | null;

	@IsNumber()
	@IsOptional()
	transitDays?: number | null;

	@IsString()
	@IsOptional()
	rateValidUntil?: string | null;

	@IsString()
	@IsOptional()
	paymentTerms?: string | null;

	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	certifications?: string[];

	@IsString()
	@IsOptional()
	currency?: string | null;
}
