import { IsArray, IsUUID } from 'class-validator';

export class SendReminderDto {
	@IsArray()
	@IsUUID('4', { each: true })
	freightRequestSupplierIds: string[];
}
