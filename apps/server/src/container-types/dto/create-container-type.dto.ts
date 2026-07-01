import { PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import { IsBoolean, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateContainerTypeDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	name: string;

	@IsString()
	@IsOptional()
	@Trim()
	description?: string;

	@Transform(({ value }) => value ?? true)
	@IsBoolean()
	@IsOptional()
	isActive?: boolean;
}

export class UpdateContainerTypeDto extends PartialType(
	CreateContainerTypeDto
) {}
