import { ApiProperty, PartialType } from '@nestjs/swagger';
import { Transform } from 'class-transformer';
import {
	IsArray,
	IsBoolean,
	IsEmail,
	IsNotEmpty,
	IsOptional,
	IsString,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateUserDto {
	@ApiProperty({ description: 'The name of the user' })
	@IsString()
	@IsNotEmpty()
	@Trim()
	name: string;

	@ApiProperty({ description: 'The email of the user' })
	@IsEmail()
	@IsNotEmpty()
	@Trim()
	@Transform(({ value }) => value.toLowerCase().trim())
	email: string;

	@ApiProperty({ description: 'The designation ID of the user' })
	@IsString()
	@IsNotEmpty()
	designationId: string;

	@ApiProperty({ description: 'Whether the user is a system admin' })
	@IsBoolean()
	@IsOptional()
	isSystemAdmin?: boolean;

	@ApiProperty({ description: 'Additional permissions for the user role' })
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	permissions?: string[];

	@ApiProperty({ description: 'Organisation IDs to assign to the user' })
	@IsOptional()
	@IsArray()
	@IsString({ each: true })
	organisationIds?: string[];
}

export class UpdateUserDto extends PartialType(CreateUserDto) {}
