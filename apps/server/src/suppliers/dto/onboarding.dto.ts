import { SupplierContactType } from '@repo/db';
import { Type } from 'class-transformer';
import {
	IsArray,
	IsBoolean,
	IsEnum,
	IsInt,
	IsNumber,
	IsOptional,
	IsString,
	ValidateNested,
} from 'class-validator';

export class UpdateCompanyDto {
	@IsOptional()
	@IsString()
	legalEntityName?: string | null;

	@IsOptional()
	@IsString()
	registrationNumber?: string | null;

	@IsOptional()
	@IsString()
	website?: string | null;

	@IsOptional()
	@IsInt()
	yearEstablished?: number | null;

	@IsOptional()
	@IsInt()
	employeeCount?: number | null;

	@IsOptional()
	@IsNumber()
	annualRevenue?: number | null;

	@IsOptional()
	@IsString()
	businessDescription?: string | null;
}

export class ContactDto {
	@IsEnum(SupplierContactType)
	type: SupplierContactType;

	@IsOptional()
	@IsString()
	name?: string | null;

	@IsOptional()
	@IsString()
	email?: string | null;

	@IsOptional()
	@IsString()
	phone?: string | null;

	@IsOptional()
	@IsString()
	designation?: string | null;
}

export class UpdateContactsDto {
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ContactDto)
	contacts: ContactDto[];
}

export class AddressDto {
	@IsOptional()
	@IsString()
	id?: string;

	@IsOptional()
	@IsBoolean()
	isDefault?: boolean;

	@IsOptional()
	@IsString()
	addressLine1?: string | null;

	@IsOptional()
	@IsString()
	addressLine2?: string | null;

	@IsOptional()
	@IsString()
	city?: string | null;

	@IsOptional()
	@IsString()
	state?: string | null;

	@IsOptional()
	@IsString()
	postalCode?: string | null;

	@IsOptional()
	@IsString()
	country?: string | null;
}

export class UpdateAddressesDto {
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => AddressDto)
	addresses: AddressDto[];
}

export enum ReviewDecision {
	APPROVE = 'APPROVE',
	REJECT = 'REJECT',
}

export class ReviewOnboardingDto {
	@IsEnum(ReviewDecision)
	decision: ReviewDecision;

	@IsOptional()
	@IsString()
	note?: string | null;
}

export class AuditLogQueryDto {
	@IsOptional()
	@IsString()
	cursor?: string;

	@IsOptional()
	@Type(() => Number)
	@IsInt()
	limit?: number;
}
