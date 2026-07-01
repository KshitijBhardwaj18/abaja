import { ApiProperty, PartialType } from '@nestjs/swagger';
import { DESIGNATION_LEVELS, PERMISSIONS } from '@repo/constants';
import {
	IsArray,
	IsIn,
	IsNotEmpty,
	IsOptional,
	IsString,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

const validPermissions = Object.values(PERMISSIONS).map(
	(permission) => permission.value
);

export class CreateDesignationDto {
	@ApiProperty({ description: 'The level of the designation' })
	@IsString()
	@IsNotEmpty()
	@Trim()
	@IsIn(DESIGNATION_LEVELS)
	level: string;

	@ApiProperty({ description: 'The name of the designation' })
	@IsString()
	@IsNotEmpty()
	@Trim()
	name: string;

	@ApiProperty({ description: 'The label of the designation' })
	@IsString()
	@IsNotEmpty()
	@Trim()
	label: string;

	@ApiProperty({ description: 'The description of the designation' })
	@IsString()
	@IsOptional()
	@Trim()
	description?: string;

	@ApiProperty({ description: 'The permissions of the designation' })
	@IsArray()
	@IsNotEmpty()
	@IsIn(validPermissions, { each: true })
	permissions: string[];
}

export class UpdateDesignationDto extends PartialType(CreateDesignationDto) {}
