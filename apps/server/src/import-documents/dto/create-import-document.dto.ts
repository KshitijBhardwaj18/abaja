import {
	IsBoolean,
	IsDateString,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	Min,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateImportDocumentDto {
	@IsUUID('4')
	@IsNotEmpty()
	organisationId: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	hsCode: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	itemDescription: string;

	@IsDateString()
	@IsOptional()
	expiryDate?: string;

	@IsNumber()
	@IsOptional()
	originalQty?: number;

	@IsString()
	@IsOptional()
	@Trim()
	originalUom?: string;

	@IsNumber()
	@Min(0)
	@IsOptional()
	availableQty?: number;

	@IsString()
	@IsOptional()
	@Trim()
	availableUom?: string;

	@IsString()
	@IsOptional()
	@Trim()
	notes?: string;

	@IsBoolean()
	@IsOptional()
	isActive?: boolean;

	// Permit-only fields
	@IsString()
	@IsOptional()
	@Trim()
	permitNumber?: string;

	@IsString()
	@IsOptional()
	@Trim()
	tradeName?: string;

	@IsString()
	@IsOptional()
	@Trim()
	manufacturer?: string;

	// Exemption-only fields
	@IsString()
	@IsOptional()
	@Trim()
	category?: string;

	@IsString()
	@IsOptional()
	@Trim()
	exemptionNumber?: string;
}

export class UpdateImportDocumentDto extends CreateImportDocumentDto {}
