import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsNotEmpty, IsUUID } from 'class-validator';

export class CreateRfqDto {
	@ApiProperty({ description: 'The requisition this RFQ is raised for' })
	@IsUUID()
	@IsNotEmpty()
	requisitionId: string;

	@ApiProperty({ description: 'Due date for supplier quotes (ISO 8601 date)' })
	@IsISO8601()
	@IsNotEmpty()
	rfqDueDate: string;
}
