import { IsArray, IsUUID } from 'class-validator';

export class CreateFreightPoDto {
	@IsArray()
	@IsUUID('4', { each: true })
	itemIds: string[];
}
