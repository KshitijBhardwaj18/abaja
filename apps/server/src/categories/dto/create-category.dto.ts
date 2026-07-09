import { PartialType } from '@nestjs/swagger';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateCategoryDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	code: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	name: string;

	@IsString()
	@IsOptional()
	@Trim()
	description?: string;

	@IsBoolean()
	@IsOptional()
	isActive?: boolean;

	@IsBoolean()
	@IsOptional()
	showCartonSpec?: boolean;

	@IsBoolean()
	@IsOptional()
	showBoxSpec?: boolean;
}

export class UpdateCategoryDto extends PartialType(CreateCategoryDto) {}
