import { Transform } from 'class-transformer';
import {
	IsArray,
	IsInt,
	IsNumber,
	IsOptional,
	IsString,
} from 'class-validator';

const NullToUndefined = () =>
	Transform(({ value }) => (value === null ? undefined : value));

export class SaveFreightQuoteDto {
	@IsString()
	@IsOptional()
	@NullToUndefined()
	incoterm?: string;

	@IsInt()
	@IsOptional()
	@NullToUndefined()
	transitDays?: number;

	@IsString()
	@IsOptional()
	@NullToUndefined()
	rateValidUntil?: string;

	@IsString()
	@IsOptional()
	@NullToUndefined()
	paymentTerms?: string;

	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	@NullToUndefined()
	certifications?: string[];

	@IsString()
	@IsOptional()
	@NullToUndefined()
	currency?: string;

	@IsNumber()
	@IsOptional()
	@NullToUndefined()
	landedCost?: number;
}
