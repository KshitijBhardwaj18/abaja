import { IsArray, IsUUID } from 'class-validator';

export class AddForwardersDto {
	@IsArray()
	@IsUUID('4', { each: true })
	supplierIds: string[];
}
