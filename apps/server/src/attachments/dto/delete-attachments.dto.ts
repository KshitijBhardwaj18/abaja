import { IsArray, IsUUID } from 'class-validator';

export class DeleteAttachmentsDto {
	@IsArray()
	@IsUUID('4', { each: true })
	attachmentIds: string[];
}
