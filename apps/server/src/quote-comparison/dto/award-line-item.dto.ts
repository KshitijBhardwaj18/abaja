import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsUUID } from 'class-validator';

export class AwardLineItemDto {
	@ApiProperty({
		description:
			'RfqSupplier ID to award this line item to, or null to unconfirm',
		nullable: true,
		required: false,
	})
	@IsOptional()
	@IsUUID()
	rfqSupplierId: string | null;
}
