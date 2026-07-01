import { ApiProperty } from '@nestjs/swagger';
import { IsArray, IsNotEmpty, IsUUID } from 'class-validator';

export class DeleteRequisitionAttachmentsDto {
	@ApiProperty({ description: 'Array of document IDs to delete' })
	@IsArray()
	@IsUUID('4', { each: true })
	@IsNotEmpty({ each: true })
	documentIds: string[];
}
