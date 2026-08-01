import { Transform } from 'class-transformer';
import {
	IsArray,
	IsISO8601,
	IsOptional,
	IsString,
	IsUUID,
} from 'class-validator';

const NullToUndefined = () =>
	Transform(({ value }) => (value === null ? undefined : value));

export class SaveFreightPoDto {
	@IsISO8601()
	@IsOptional()
	@NullToUndefined()
	etdDate?: string;

	@IsISO8601()
	@IsOptional()
	@NullToUndefined()
	etaDate?: string;

	@IsString()
	@IsOptional()
	@NullToUndefined()
	subject?: string;

	@IsString()
	@IsOptional()
	@NullToUndefined()
	documentRef?: string;

	@IsString()
	@IsOptional()
	@NullToUndefined()
	paymentTerms?: string;

	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	termsAndConditions?: string[];

	@IsArray()
	@IsUUID('4', { each: true })
	@IsOptional()
	@Transform(({ value }) => {
		if (!Array.isArray(value)) return value;
		const unique = [...new Set(value)];
		return unique.length === value.length ? value : unique;
	})
	documentTypeIds?: string[];
}
