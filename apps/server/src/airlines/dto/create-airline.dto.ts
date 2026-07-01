import { PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateAirlineDto {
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
	country?: string;

	@Transform(({ value }) => value ?? true)
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class UpdateAirlineDto extends PartialType(CreateAirlineDto) {}
