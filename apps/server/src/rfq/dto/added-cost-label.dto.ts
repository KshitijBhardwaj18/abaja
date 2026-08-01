import { ApiProperty } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class AddedCostLabelDto {
	// Empty on creation - the row starts unnamed and gets renamed once the
	// user types into the sticky label input (see item-comparison-section.tsx).
	@ApiProperty({
		required: false,
		description: 'Cost label, e.g. Freight, Packing',
	})
	@IsString()
	@IsOptional()
	label?: string;
}
