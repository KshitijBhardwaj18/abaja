import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DocumentCategory } from '@repo/db';
import { IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';

export class CreateDocumentDto {
	@ApiProperty({ enum: DocumentCategory })
	@IsEnum(DocumentCategory)
	category: DocumentCategory;

	@ApiProperty()
	@IsUUID()
	referenceId: string;

	@ApiProperty()
	@IsUUID()
	documentTypeId: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	documentNumber?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	supplierId?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	issuedAt?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	notes?: string;
}

export class UpdateDocumentDto {
	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	documentTypeId?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	documentNumber?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsUUID()
	supplierId?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	issuedAt?: string;

	@ApiPropertyOptional()
	@IsOptional()
	@IsString()
	notes?: string;
}
