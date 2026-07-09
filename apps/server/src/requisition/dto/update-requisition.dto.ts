import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
	IsArray,
	IsISO8601,
	IsNumber,
	IsObject,
	IsOptional,
	IsString,
	IsUUID,
	Min,
	ValidateNested,
} from 'class-validator';
import { BoxSpecDto, CartonSpecDto } from './create-requisition.dto';

export class UpdateLineItemDto {
	@ApiProperty({
		required: false,
		description: 'Existing line item ID — omit for new lines',
	})
	@IsUUID()
	@IsOptional()
	id?: string;

	@ApiProperty({
		required: false,
		description: 'Client-generated key for new lines to map back',
	})
	@IsString()
	@IsOptional()
	tempId?: string;

	@ApiProperty({ required: false })
	@IsUUID()
	@IsOptional()
	siteProductFor?: string;

	@ApiProperty({ required: false })
	@IsUUID()
	@IsOptional()
	category?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	itemId?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	itemDescription?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	itemCodeReference?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	hsCode?: string;

	@ApiProperty({ required: false })
	@IsISO8601()
	@IsOptional()
	needByDate?: string;

	@ApiProperty({ required: false })
	@IsNumber()
	@Min(1)
	@IsOptional()
	quantity?: number;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	uom?: string;

	@ApiProperty({ required: false })
	@IsNumber()
	@IsOptional()
	availableStock?: number;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	remarks?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	contractDuration?: string;

	@ApiProperty({ required: false, type: CartonSpecDto })
	@IsObject()
	@IsOptional()
	@ValidateNested()
	@Type(() => CartonSpecDto)
	cartonSpec?: CartonSpecDto;

	@ApiProperty({ required: false, type: BoxSpecDto })
	@IsObject()
	@IsOptional()
	@ValidateNested()
	@Type(() => BoxSpecDto)
	boxSpec?: BoxSpecDto;
}

export class UpdateRequisitionDto {
	@ApiProperty({ required: false })
	@IsUUID()
	@IsOptional()
	departmentId?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	isoFormNo?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	remarks?: string;

	@ApiProperty({ type: [UpdateLineItemDto], required: false })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => UpdateLineItemDto)
	@IsOptional()
	lines?: UpdateLineItemDto[];

	@ApiProperty({
		required: false,
		description: 'IDs of existing line items to delete',
	})
	@IsArray()
	@IsUUID('4', { each: true })
	@IsOptional()
	deletedLineIds?: string[];
}
