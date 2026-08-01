import { IsString, MinLength } from 'class-validator';

export class CreateQuoteFieldDto {
	@IsString()
	@MinLength(1)
	name: string;
}
