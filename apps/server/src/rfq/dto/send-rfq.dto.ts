import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';
import {
	ArrayNotEmpty,
	IsArray,
	IsUUID,
	ValidateNested,
} from 'class-validator';

export class SupplierLineAssignmentDto {
	@ApiProperty({ description: 'RFQ line item ID' })
	@IsUUID('4')
	lineItemId: string;

	@ApiProperty({ description: 'Supplier ID' })
	@IsUUID('4')
	supplierId: string;
}

export class SendRfqDto {
	@ApiProperty({
		type: [SupplierLineAssignmentDto],
		description: 'Per-line supplier assignments',
	})
	@IsArray()
	@ArrayNotEmpty()
	@ValidateNested({ each: true })
	@Type(() => SupplierLineAssignmentDto)
	assignments: SupplierLineAssignmentDto[];
}
