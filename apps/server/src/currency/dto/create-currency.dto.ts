import { Type } from 'class-transformer';
import {
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsPositive,
	IsString,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateCurrencyDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	isoCode: string;

	@IsString()
	@IsOptional()
	@Trim()
	numericIsoCode?: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	currencyName: string;

	@IsString()
	@IsOptional()
	@Trim()
	countryOrRegion?: string;

	@IsString()
	@IsOptional()
	@Trim()
	symbol?: string;

	@Type(() => Number)
	@IsNumber()
	@IsPositive()
	@IsOptional()
	rateToOmanRial?: number;
}
