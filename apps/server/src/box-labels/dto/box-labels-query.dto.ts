import { Transform } from 'class-transformer';
import {
	IsArray,
	IsBoolean,
	IsOptional,
	IsString,
	IsUUID,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';
import { PaginationDto } from 'src/common/dto/pagination.dto';

export class BoxLabelsQueryDto extends PaginationDto {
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

	@IsBoolean()
	@IsOptional()
	@Transform(({ value }) => value === 'true' || value === true)
	isActive?: boolean;
}
