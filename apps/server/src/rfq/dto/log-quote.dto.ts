import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
	ArrayNotEmpty,
	IsArray,
	IsISO8601,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	Max,
	Min,
	ValidateNested,
} from 'class-validator';

export class QuoteLineItemDto {
	@ApiProperty({ description: 'RFQ line item ID' })
	@IsUUID()
	@IsNotEmpty()
	rfqLineId: string;

	@ApiProperty({ description: 'Unit price quoted by the supplier' })
	@IsNumber()
	@Min(0)
	unitPrice: number;

	@ApiProperty({ required: false, description: 'Tax / VAT percentage' })
	@IsNumber()
	@Min(0)
	@Max(100)
	@IsOptional()
	taxPct?: number;

	@ApiProperty({
		required: false,
		description: 'Lead time in days for this line',
	})
	@IsNumber()
	@Min(0)
	@IsOptional()
	leadTimeDays?: number;

	@ApiProperty({ required: false, description: 'Payment terms for this line' })
	@IsString()
	@IsOptional()
	paymentTerms?: string;
}

export class LogQuoteDto {
	@ApiProperty({ description: 'Currency code e.g. OMR, USD' })
	@IsString()
	@IsNotEmpty()
	currency: string;

	@ApiProperty({ description: 'Quote validity date (ISO 8601)' })
	@IsISO8601()
	@IsNotEmpty()
	quoteValidUntil: string;

	@ApiProperty({
		required: false,
		description: 'Overall discount on the quote (%)',
	})
	@IsNumber()
	@Min(0)
	@Max(100)
	@IsOptional()
	discountPct?: number;

	@ApiProperty({
		required: false,
		description: 'Qualifications covered by supplier',
	})
	@IsString({ each: true })
	@IsArray()
	@IsOptional()
	qualifications?: string[];

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	remarks?: string;

	@ApiProperty({ type: [QuoteLineItemDto] })
	@IsArray()
	@ArrayNotEmpty()
	@ValidateNested({ each: true })
	@Type(() => QuoteLineItemDto)
	lines: QuoteLineItemDto[];
}
