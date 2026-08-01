import { ApiProperty } from '@nestjs/swagger';
import { INBOX_TAGS, type InboxTag } from '@repo/types';
import { Transform, Type } from 'class-transformer';
import {
	ArrayMaxSize,
	IsArray,
	IsIn,
	IsInt,
	IsISO8601,
	IsOptional,
	IsString,
	IsUUID,
	Max,
	Min,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

const toArray = ({ value }: { value: unknown }): string[] | undefined => {
	if (value === undefined) return undefined;
	const raw = Array.isArray(value) ? value : [value];
	return raw
		.flatMap((v) => String(v).split(','))
		.map((s) => s.trim())
		.filter(Boolean);
};

export class InboxQueryDto {
	@ApiProperty({ required: false })
	@IsString()
	@IsOptional()
	@Trim()
	search?: string;

	@ApiProperty({ enum: INBOX_TAGS, required: false })
	@IsIn(INBOX_TAGS)
	@IsOptional()
	tag?: InboxTag;

	@ApiProperty({
		required: false,
		enum: ['sent'],
		description: 'When "sent", scope prev/next to emails we have replied to',
	})
	@IsIn(['sent'])
	@IsOptional()
	box?: 'sent';

	@ApiProperty({
		required: false,
		description: 'Filter to emails tied to this requisition',
	})
	@IsUUID()
	@IsOptional()
	requisitionId?: string;

	@ApiProperty({
		required: false,
		type: [String],
		description: 'Filter by matched suppliers',
	})
	@Transform(toArray)
	@IsArray()
	@ArrayMaxSize(10)
	@IsUUID('all', { each: true })
	@IsOptional()
	supplierIds?: string[];

	@ApiProperty({
		required: false,
		type: [String],
		description: 'Filter by RFQ handlers (contact persons)',
	})
	@Transform(toArray)
	@IsArray()
	@ArrayMaxSize(10)
	@IsUUID('all', { each: true })
	@IsOptional()
	handlerIds?: string[];

	@ApiProperty({
		required: false,
		description: 'ISO date — filter receivedAt >=',
	})
	@IsISO8601()
	@IsOptional()
	dateFrom?: string;

	@ApiProperty({
		required: false,
		description: 'ISO date — filter receivedAt <=',
	})
	@IsISO8601()
	@IsOptional()
	dateTo?: string;

	@ApiProperty({ required: false, default: 1 })
	@Type(() => Number)
	@IsInt()
	@Min(1)
	@IsOptional()
	page: number = 1;

	@ApiProperty({ required: false, default: 15 })
	@Type(() => Number)
	@IsInt()
	@Min(1)
	@Max(100)
	@IsOptional()
	limit: number = 15;
}
