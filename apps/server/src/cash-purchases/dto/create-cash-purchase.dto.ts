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
	ValidateNested,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CashPurchaseItemDto {
	@IsUUID()
	@IsNotEmpty()
	itemId: string;

	@IsNumber()
	@Min(0)
	quantity: number;

	@IsString()
	@IsNotEmpty()
	@Trim()
	uom: string;

	@IsNumber()
	@Min(0)
	amount: number;
}

export class CreateCashPurchaseDto {
	@IsUUID()
	@IsNotEmpty()
	requisitionId: string;

	@IsUUID()
	@IsNotEmpty()
	organisationId: string;

	@IsUUID()
	@IsOptional()
	siteId?: string;

	@IsUUID()
	@IsNotEmpty()
	categoryId: string;

	@IsUUID()
	@IsOptional()
	supplierId?: string;

	@IsUUID()
	@IsOptional()
	handlerId?: string;

	@IsUUID()
	@IsOptional()
	logOnBehalfOfId?: string;

	@IsISO8601()
	@IsNotEmpty()
	purchaseDate: string;

	@IsString()
	@IsOptional()
	@Trim()
	receiptNumber?: string;

	@IsString()
	@IsOptional()
	@Trim()
	notes?: string;

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => CashPurchaseItemDto)
	items: CashPurchaseItemDto[];
}
