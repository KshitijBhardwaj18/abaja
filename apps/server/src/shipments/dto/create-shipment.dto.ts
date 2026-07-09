import { OmitType, PartialType } from '@nestjs/swagger';
import { ModeOfTransport } from '@repo/db';
import { Transform, Type } from 'class-transformer';
import {
	IsArray,
	IsEnum,
	IsISO8601,
	IsNotEmpty,
	IsOptional,
	IsString,
	IsUUID,
	ValidateNested,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';
import { CargoItemDto } from './cargo-item.dto';

export class CreateShipmentDto {
	@IsUUID()
	@IsNotEmpty()
	purchaseOrderId: string;

	@IsEnum(ModeOfTransport)
	@IsNotEmpty()
	modeOfTransport: ModeOfTransport;

	@IsUUID()
	@IsOptional()
	containerTypeId?: string;

	@IsString()
	@IsOptional()
	@Trim()
	loadType?: string;

	@IsString()
	@IsOptional()
	@Trim()
	serviceLevel?: string;

	@IsString()
	@IsOptional()
	@Trim()
	commodity?: string;

	@IsString()
	@IsOptional()
	@Trim()
	pol?: string;

	@IsString()
	@IsOptional()
	@Trim()
	pod?: string;

	@IsString()
	@IsOptional()
	@Trim()
	originCity?: string;

	@IsString()
	@IsOptional()
	@Trim()
	destinationCity?: string;

	@IsString()
	@IsOptional()
	@Trim()
	borderCrossing?: string;

	@IsISO8601()
	@IsOptional()
	cargoReadyDate?: string;

	@IsISO8601()
	@IsOptional()
	needByDate?: string;

	@IsISO8601()
	@IsOptional()
	quoteDeadline?: string;

	@IsString()
	@IsOptional()
	@Trim()
	pickupAddress?: string;

	@IsUUID()
	@IsOptional()
	deliveryOrganisationId?: string;

	@IsString()
	@IsOptional()
	@Trim()
	deliveryAddress?: string;

	@IsArray()
	@IsString({ each: true })
	@IsOptional()
	@Transform(({ value }) => value ?? [])
	specialRequirements?: string[];

	@IsArray()
	@IsOptional()
	@ValidateNested({ each: true })
	@Type(() => CargoItemDto)
	cargoItems?: CargoItemDto[];
}

export class UpdateShipmentDto extends PartialType(
	OmitType(CreateShipmentDto, ['purchaseOrderId'] as const)
) {}
