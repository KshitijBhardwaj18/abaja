import { Transform } from 'class-transformer';
import {
	IsBoolean,
	IsISO8601,
	IsNotEmpty,
	IsOptional,
	IsString,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreatePayTermDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	code: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	description: string;

	@IsISO8601()
	@IsOptional()
	effectiveFrom?: string;

	@IsISO8601()
	@IsOptional()
	effectiveTo?: string;

	@Transform(({ value }) => value ?? true)
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}
