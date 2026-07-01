import { ApiProperty } from '@nestjs/swagger';
import { IsISO8601, IsOptional } from 'class-validator';

export class UpdateEtaDateDto {
	@ApiProperty({
		required: false,
		description: 'ISO 8601 date or null to clear',
	})
	@IsISO8601()
	@IsOptional()
	etaDate?: string | null;
}
