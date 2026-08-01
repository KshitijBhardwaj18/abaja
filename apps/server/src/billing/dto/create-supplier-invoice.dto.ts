import { Type } from 'class-transformer';
import {
	IsArray,
	IsIn,
	IsISO8601,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	Min,
	ValidateNested,
} from 'class-validator';
import { EmptyToUndefined } from 'src/common/decorators/empty-to-undefined.decorator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class SupplierInvoicePaymentDto {
	@IsUUID()
	@IsOptional()
	id?: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	currency: string;

	@IsNumber()
	@Min(0)
	amount: number;

	@IsISO8601()
	@IsNotEmpty()
	dueDate: string;

	@EmptyToUndefined()
	@IsISO8601()
	@IsOptional()
	paidDate?: string | null;

	@IsIn(['OPEN', 'PAID'])
	status: 'OPEN' | 'PAID';
}

export class CreateSupplierInvoiceDto {
	@IsUUID()
	@IsNotEmpty()
	purchaseOrderId: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	invoiceNumber: string;

	@EmptyToUndefined()
	@IsISO8601()
	@IsOptional()
	invoiceDate?: string;

	@IsISO8601()
	@IsNotEmpty()
	dueDate: string;

	@IsNumber()
	@Min(0)
	@IsOptional()
	amount?: number;

	@IsString()
	@IsNotEmpty()
	@Trim()
	currency: string;

	@IsNumber()
	@Min(0.0001)
	exchangeRate: number;

	@IsString()
	@IsNotEmpty()
	vatRate: string;

	@IsNumber()
	@Min(0)
	@IsOptional()
	finalPayableRo?: number;

	@IsString()
	@IsOptional()
	@Trim()
	remark?: string;

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => SupplierInvoicePaymentDto)
	@IsOptional()
	payments?: SupplierInvoicePaymentDto[];
}
