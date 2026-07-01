import { SupplierType } from '@repo/db';
import {
	ArrayNotEmpty,
	IsArray,
	IsEmail,
	IsEnum,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export class CreateSupplierDto {
	@IsString()
	@IsNotEmpty()
	@Trim()
	name: string;

	@IsEmail()
	@IsNotEmpty()
	@Trim()
	email: string;

	@IsArray()
	@ArrayNotEmpty()
	@IsEnum(SupplierType, { each: true })
	types: SupplierType[];

	@IsString()
	@IsNotEmpty()
	@Trim()
	country: string;

	@IsArray()
	@IsUUID('4', { each: true })
	@IsOptional()
	categoryIds?: string[];
}
