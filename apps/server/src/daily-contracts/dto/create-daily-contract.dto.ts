import { Type } from 'class-transformer';
import {
	IsArray,
	IsISO8601,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	Min,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateDailyContractDto {
	@IsUUID()
	@IsNotEmpty()
	organisationId: string;

	@IsUUID()
	@IsNotEmpty()
	categoryId: string;

	@IsUUID()
	@IsOptional()
	supplierId?: string;

	@IsNumber()
	@Min(0)
	@Type(() => Number)
	contractAmount: number;

	@IsString()
	@IsOptional()
	@Trim()
	poNumber?: string;

	@IsString()
	@IsOptional()
	@Trim()
	isoReference?: string;

	@IsISO8601()
	@IsNotEmpty()
	issueDate: string;

	@IsString()
	@IsOptional()
	@Trim()
	duration?: string;

	@IsISO8601()
	@IsNotEmpty()
	expiryDate: string;

	@IsString()
	@IsOptional()
	@Trim()
	deliveryTerms?: string;

	@IsString()
	@IsOptional()
	@Trim()
	paymentTerms?: string;

	@IsString()
	@IsOptional()
	@Trim()
	deliverTo?: string;

	@IsString()
	@IsOptional()
	@Trim()
	supplierContact?: string;

	@IsString()
	@IsOptional()
	notesSpecialTerms?: string;

	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	termsAndConditions?: string[];
}
