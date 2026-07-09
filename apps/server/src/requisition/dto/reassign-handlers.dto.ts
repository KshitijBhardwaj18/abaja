import { ApiProperty } from '@nestjs/swagger';
import { PurchaseType } from '@repo/db';
import { Type } from 'class-transformer';
import {
	IsArray,
	IsEnum,
	IsOptional,
	IsUUID,
	ValidateNested,
} from 'class-validator';

export class ReassignLineDto {
	@ApiProperty()
	@IsUUID()
	lineId: string;

	// undefined = leave unchanged; null = explicitly clear back to the
	// requisition's default handler; a uuid = assign to that handler.
	@ApiProperty({ required: false, nullable: true })
	@IsUUID()
	@IsOptional()
	handlerId?: string | null;

	// Omitted (or unchanged) when the item is locked — sourcing already
	// started for an Import item, or a PO already exists for a Local item.
	@ApiProperty({ enum: PurchaseType, required: false })
	@IsEnum(PurchaseType)
	@IsOptional()
	purchaseType?: PurchaseType;
}

export class ReassignHandlersDto {
	// The requisition's default handler is fixed once the Purchase Head sets
	// it at approval time — there is no way to change it here, only per-line
	// handler/purchase type assignments are reassignable.
	@ApiProperty({ type: [ReassignLineDto] })
	@IsArray()
	@ValidateNested({ each: true })
	@Type(() => ReassignLineDto)
	lineAssignments: ReassignLineDto[];
}
