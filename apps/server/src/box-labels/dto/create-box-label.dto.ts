import { PartialType } from '@nestjs/swagger';
import {
	IsBoolean,
	IsInt,
	IsNotEmpty,
	IsOptional,
	IsString,
	Min,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateBoxLabelDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	code: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	refNumber: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	description: string;

	@IsInt()
	@Min(1)
	@IsOptional()
	sizeL?: number;

	@IsInt()
	@Min(1)
	@IsOptional()
	sizeB?: number;

	@IsInt()
	@Min(1)
	@IsOptional()
	sizeH?: number;

	@IsString()
	@IsOptional()
	@Trim()
	colour?: string;

	@IsString()
	@IsOptional()
	@Trim()
	board?: string;

	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class UpdateBoxLabelDto extends PartialType(CreateBoxLabelDto) {}
