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

export class LineAssignmentDto {
	@ApiProperty()
	@IsUUID()
	lineId: string;

	@ApiProperty({ required: false })
	@IsUUID()
	@IsOptional()
	handlerId?: string;

	@ApiProperty({ enum: PurchaseType })
	@IsEnum(PurchaseType)
	purchaseType: PurchaseType;
}

export class ApproveRequisitionDto {
	@ApiProperty({ required: false })
	@IsUUID()
	@IsOptional()
	handlerId?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	@Trim()
	notes?: string;

	@ApiProperty({ type: [LineAssignmentDto], required: false })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => LineAssignmentDto)
	@IsOptional()
	lineAssignments?: LineAssignmentDto[];
}
