import { PartialType } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateUomDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	uom: string;

	@IsString()
	@IsNotEmpty()
	@Trim()
	uomDesc: string;

	@IsString()
	@IsOptional()
	@Trim()
	uomClass?: string;

	@IsString()
	@IsOptional()
	@Trim()
	uomClassDesc?: string;
}

export class UpdateUomDto extends PartialType(CreateUomDto) {}
