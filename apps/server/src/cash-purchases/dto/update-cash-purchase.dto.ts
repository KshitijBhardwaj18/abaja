import { PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateCashPurchaseDto } from './create-cash-purchase.dto';

export class UpdateCashPurchaseDto extends PartialType(CreateCashPurchaseDto) {
	@IsOptional()
	@IsBoolean()
	@Transform(({ value }) => value === true || value === 'true')
	removeReceipt?: boolean;
}
