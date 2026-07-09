import { IsArray, IsUUID } from 'class-validator';

export class SendFreightRfqDto {
	@IsArray()
	@IsUUID('4', { each: true })
	supplierIds: string[];
}
