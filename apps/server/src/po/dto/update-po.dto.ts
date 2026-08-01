import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
	IsArray,
	IsDateString,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	Max,
	Min,
	ValidateNested,
} from 'class-validator';

export class UpdatePoLineItemDto {
	@ApiPropertyOptional()
	@IsUUID()
	id: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	productName?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	hsCode?: string;

	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	needByDate?: string;

	@ApiPropertyOptional()
	@IsNumber()
	@IsOptional()
	quantity?: number;

	@ApiPropertyOptional()
	@IsNumber()
	@IsOptional()
	unitRate?: number;

	@ApiPropertyOptional()
	@IsNumber()
	@Min(0)
	@Max(100)
	@IsOptional()
	vatPct?: number;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	itemId?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	finishedProductNotes?: string;

	@ApiPropertyOptional({ nullable: true })
	@IsOptional()
	importDocumentId?: string | null;
}

export class UpdatePoAdditionalChargeDto {
	@ApiPropertyOptional()
	@IsUUID()
	@IsOptional()
	id?: string;

	@ApiPropertyOptional()
	@IsNumber()
	@IsOptional()
	srNo?: number;

	@ApiProperty()
	@IsString()
	label: string;

	@ApiProperty()
	@IsNumber()
	@Min(0)
	amount: number;
}

export class UpdatePoDto {
	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	poDate?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	isoDocumentRef?: string;

	// Footer and stamp are always the same organisation as the letterhead —
	// there's no independent field for them; the service derives both from
	// this one value.
	@ApiPropertyOptional({ nullable: true })
	@IsUUID()
	@IsOptional()
	letterheadOrganisationId?: string | null;

	@ApiPropertyOptional()
	@IsDateString()
	@IsOptional()
	deliveryRequiredBy?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	currency?: string;

	@ApiPropertyOptional()
	@IsNumber()
	@Min(0)
	@IsOptional()
	rateToOmanRial?: number;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	toSupplier?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	toSupplierAddress?: string;

	@ApiPropertyOptional()
	@Transform(({ value }) => (value === '' ? null : value))
	@IsUUID()
	@IsOptional()
	masterSupplierId?: string | null;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	correspondenceOrgName?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	correspondenceAddress?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	deliveryTo?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	subject?: string;

	@ApiPropertyOptional()
	@IsNumber()
	@Min(0)
	@Max(100)
	@IsOptional()
	supplierDiscountPercentage?: number;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	modeOfTransport?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	deliveryTerms?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	inspectionTerms?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	paymentTerms?: string;

	@ApiPropertyOptional()
	@IsString()
	@IsOptional()
	confirmationWriteup?: string;

	@ApiPropertyOptional()
	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	termsAndConditions?: string[];

	@ApiPropertyOptional()
	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	documentsRequired?: string[];

	@ApiPropertyOptional({ type: [UpdatePoLineItemDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => UpdatePoLineItemDto)
	@IsOptional()
	lineItems?: UpdatePoLineItemDto[];

	@ApiPropertyOptional({ type: [UpdatePoAdditionalChargeDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => UpdatePoAdditionalChargeDto)
	@IsOptional()
	additionalCharges?: UpdatePoAdditionalChargeDto[];
}
