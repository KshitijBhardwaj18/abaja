import { IsString, MinLength } from 'class-validator';

export class ReturnFreightPoDto {
	@IsString()
	@MinLength(1)
	reason: string;
}
