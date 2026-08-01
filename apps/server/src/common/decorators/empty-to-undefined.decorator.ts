import { Transform } from 'class-transformer';

// class-validator's @IsOptional() only skips null/undefined, not ''. Fields
// that are optional-but-format-validated (@IsEmail, @IsISO8601, etc.) reject
// an empty string the frontend legitimately sends for "cleared"/"not set".
// This normalizes '' to undefined before validation runs, matching how the
// frontend Zod schemas treat an empty optional field.
export function EmptyToUndefined() {
	return Transform(({ value }) =>
		typeof value === 'string' && value.trim() === '' ? undefined : value
	);
}
