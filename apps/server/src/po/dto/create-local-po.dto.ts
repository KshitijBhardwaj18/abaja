import { ApiProperty } from '@nestjs/swagger';
import { PurchaseTypeEnum } from '@repo/enums';
import {
	ArrayMinSize,
	ArrayUnique,
	IsArray,
	IsEnum,
	IsOptional,
	IsUUID,
} from 'class-validator';

export class CreateLocalPoDto {
	@ApiProperty({ type: [String] })
	@IsArray()
	@ArrayMinSize(1)
	@ArrayUnique()
	@IsUUID('4', { each: true })
	lineIds: string[];

	// Defaults to LOCAL - the Import path uses this same endpoint to let a
	// handler create a PO directly for IMPORT items without waiting for an
	// award, without touching what the LOCAL item-picker itself shows.
	@ApiProperty({ enum: PurchaseTypeEnum, required: false })
	@IsOptional()
	@IsEnum(PurchaseTypeEnum)
	purchaseType?: PurchaseTypeEnum;
}
