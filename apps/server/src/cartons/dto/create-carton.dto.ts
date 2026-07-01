import { PartialType } from '@nestjs/swagger';
import {
	IsBoolean,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	Min,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateCartonDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	code: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	name: string;

	@IsUUID('4')
	@IsNotEmpty()
	organisationId: string;

	@IsUUID('4')
	@IsNotEmpty()
	categoryId: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	description: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	boxType: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	topLiner: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	fluteType: string;

	@IsInt()
	@Min(1)
	plyCount: number;

	@IsString()
	@IsNotEmpty()
	@Trim()
	printFinish: string;

	@IsInt()
	@Min(1)
	gsm: number;

	@IsInt()
	@Min(1)
	lengthMm: number;

	@IsInt()
	@Min(1)
	widthMm: number;

	@IsInt()
	@Min(1)
	heightMm: number;

	@IsString()
	@IsNotEmpty()
	@Trim()
	uom: string;

	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class UpdateCartonDto extends PartialType(CreateCartonDto) {}
