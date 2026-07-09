import { Transform, Type } from 'class-transformer';
import { IsInt, IsOptional, IsString, Max, Min } from 'class-validator';

export class UsersQueryDto {
	@IsString({ each: true })
	@Transform(({ value }) =>
		Array.isArray(value) ? value : value ? [value] : undefined
	)
	@IsOptional()
	designationIds?: string[];

	@Type(() => Number)
	@IsInt()
	@Min(1)
	@IsOptional()
	page: number = 1;

	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(100)
	@IsOptional()
	limit: number = 10;
}

export class AllUsersQueryDto {
	@IsString()
	@IsOptional()
	designation?: string;

	@IsString()
	@IsOptional()
	organisationId?: string;
}
