import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsNotEmpty } from 'class-validator';

export class UpdateRfqDueDateDto {
	@ApiProperty({ description: 'New due date for supplier quotes (ISO 8601)' })
	@IsISO8601()
	@IsNotEmpty()
	rfqDueDate: string;
}
