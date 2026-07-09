import { ApiProperty } from '@nestjs/swagger';
import { LineType } from '@repo/db';
import { Type } from 'class-transformer';
import {
	IsArray,
	IsEnum,
	IsISO8601,
	IsNotEmpty,
	IsNumber,
	IsObject,
	IsOptional,
	IsString,
	IsUUID,
	Min,
	ValidateNested,
} from 'class-validator';

export class CartonSpecDto {
	@ApiProperty({ required: false })
	@IsUUID()
	@IsOptional()
	sourceCartonId?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	boxType?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	fluteType?: string;

	@ApiProperty({ required: false })
	@IsNumber()
	@IsOptional()
	plyCount?: number;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	topLiner?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	printFinish?: string;

	@ApiProperty({ required: false })
	@IsNumber()
	@IsOptional()
	gsm?: number;

	@ApiProperty({ required: false })
	@IsNumber()
	@IsOptional()
	lengthMm?: number;

	@ApiProperty({ required: false })
	@IsNumber()
	@IsOptional()
	widthMm?: number;

	@ApiProperty({ required: false })
	@IsNumber()
	@IsOptional()
	heightMm?: number;
}

export class BoxSpecDto {
	@ApiProperty({ required: false })
	@IsUUID()
	@IsOptional()
	sourceBoxLabelId?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	code?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	refNumber?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	description?: string;

	@ApiProperty({ required: false })
	@IsNumber()
	@IsOptional()
	sizeL?: number;

	@ApiProperty({ required: false })
	@IsNumber()
	@IsOptional()
	sizeB?: number;

	@ApiProperty({ required: false })
	@IsNumber()
	@IsOptional()
	sizeH?: number;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	colour?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	board?: string;
}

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

export class CreateRequisitionDto {
	@ApiProperty({ enum: LineType })
	@IsEnum(LineType)
	lineType: LineType;

	@ApiProperty({ required: false })
	@IsUUID()
	@IsOptional()
	departmentId?: string;

	@ApiProperty({
		required: false,
		description:
			'User to attribute this requisition to. Defaults to the logged-in user when raising on behalf of someone else is not applicable.',
	})
	@IsUUID()
	@IsOptional()
	requesterId?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	isoFormNo?: string;

	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	remarks?: string;

	@ApiProperty({ type: [CreateLineItemDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => CreateLineItemDto)
	lines: CreateLineItemDto[];
}
