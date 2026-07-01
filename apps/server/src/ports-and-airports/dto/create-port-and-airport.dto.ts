import { PartialType } from '@nestjs/swagger';
import { PortAndAirportTypeEnum } from '@repo/enums';
import { IsEnum, IsNotEmpty, IsOptional, IsString } from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreatePortAndAirportDto {
	@IsEnum(PortAndAirportTypeEnum)
	@IsNotEmpty()
	type: PortAndAirportTypeEnum;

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
	city?: string;

	@IsString()
	@IsOptional()
	@Trim()
	country?: string;
}

export class UpdatePortAndAirportDto extends PartialType(
	CreatePortAndAirportDto
) {}
