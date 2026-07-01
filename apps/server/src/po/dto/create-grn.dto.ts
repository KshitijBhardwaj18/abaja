import { GrnReason } from '@repo/db';
import { Type } from 'class-transformer';
import {
	IsArray,
	IsEnum,
	IsNotEmpty,
	IsNumber,
	IsOptional,
	IsString,
	IsUUID,
	Min,
	ValidateIf,
	ValidateNested,
} from 'class-validator';

export class GrnLineDto {
	@IsUUID()
	poLineItemId: string;

	@IsNumber()
	@Min(0)
	receivedQty: number;
}

export class CreateGrnDto {
	@IsEnum(GrnReason)
	reason: GrnReason;

	@ValidateIf((o) => o.reason === GrnReason.OTHER)
	@IsString()
	@IsNotEmpty()
	otherReason?: string;

	@IsOptional()
	@IsString()
	note?: string;

	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => GrnLineDto)
	lines: GrnLineDto[];
}
