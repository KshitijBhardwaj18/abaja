import { ApiProperty } from '@nestjs/swagger';
import { ArrayNotEmpty, IsArray, IsUUID } from 'class-validator';

export class AddDraftSupplierDto {
	@ApiProperty({ description: 'Supplier IDs to add as draft', type: [String] })
	@IsArray()
	@ArrayNotEmpty()
	@IsUUID('4', { each: true })
	supplierIds: string[];
}
