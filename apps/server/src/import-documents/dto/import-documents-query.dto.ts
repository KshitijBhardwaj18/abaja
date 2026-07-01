import { ImportDocumentStatus } from '@repo/db';
import { Transform } from 'class-transformer';
import { IsArray, IsEnum, IsOptional, IsString, IsUUID } from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';
import { PaginationDto } from 'src/common/dto/pagination.dto';

export class ImportDocumentsQueryDto extends PaginationDto {
	@IsArray()
	@IsUUID('4', { each: true })
	@IsOptional()
	@Transform(({ value }) =>
		typeof value === 'string' ? value.split(',') : value
	)
	ids?: string[];

	@IsString()
	@IsOptional()
	@Trim()
	search?: string;

	@IsEnum(ImportDocumentStatus)
	@IsOptional()
	status?: ImportDocumentStatus;
}
