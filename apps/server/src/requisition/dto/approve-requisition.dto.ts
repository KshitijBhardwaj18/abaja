import { ApiProperty } from '@nestjs/swagger';
import { PurchaseType } from '@repo/db';
import { Type } from 'class-transformer';
import {
	IsArray,
	IsEnum,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class LineHandlerDto {
	@ApiProperty()
	@IsUUID()
	lineId: string;

	@ApiProperty()
	@IsUUID()
	handlerId: string;
}

export class ApproveRequisitionDto {
	@ApiProperty({ required: false })
	@IsUUID()
	@IsOptional()
	handlerId?: string;

	@ApiProperty({ enum: PurchaseType, required: false })
	@IsEnum(PurchaseType)
	@IsOptional()
	purchaseType?: PurchaseType;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	@Trim()
	notes?: string;

	@ApiProperty({ type: [LineHandlerDto], required: false })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => LineHandlerDto)
	@IsOptional()
	lineHandlers?: LineHandlerDto[];
}
