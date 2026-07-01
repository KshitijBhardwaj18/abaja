import { ApiProperty } from '@nestjs/swagger';
import { LineType } from '@repo/db';
import { Type } from 'class-transformer';
import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsISO8601,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	Min,
	ValidateNested,
} from 'class-validator';

export class CreateLineItemDto {
	@ApiProperty({
		required: false,
		description: 'Client-generated key to map the created line back',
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

	@ApiProperty({
		description:
			'Either an existing item UUID, or a freshly-typed name to create a new item on the fly',
	})
	@IsString()
	@IsNotEmpty()
	itemId: string;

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

	@ApiProperty()
	@IsISO8601()
	@IsNotEmpty()
	needByDate: string;

	@ApiProperty()
	@IsNumber()
	@Min(1)
	quantity: number;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	uom: string;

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
}

export class CreateRequisitionDto {
	@ApiProperty({ enum: LineType })
	@IsEnum(LineType)
	lineType: LineType;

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

	@ApiProperty({ required: false })
	@IsBoolean()
	@IsOptional()
	isDraft?: boolean;

	@ApiProperty({ type: [CreateLineItemDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => CreateLineItemDto)
	lines: CreateLineItemDto[];
}
