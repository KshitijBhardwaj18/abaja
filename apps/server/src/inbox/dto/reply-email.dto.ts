import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
	IsArray,
	IsEmail,
	IsIn,
	IsNotEmpty,
	IsOptional,
	IsString,
} from 'class-validator';
import { Trim } from 'src/common/decorators/trim.decorator';

export type ReplyMode = 'reply' | 'replyAll' | 'forward';

export class ReplyEmailDto {
	@ApiPropertyOptional({ enum: ['reply', 'replyAll', 'forward'] })
	@IsOptional()
	@IsIn(['reply', 'replyAll', 'forward'])
	mode?: ReplyMode;

	@ApiPropertyOptional({ type: [String] })
	@IsOptional()
	@IsArray()
	@IsEmail({}, { each: true })
	to?: string[];

	@ApiPropertyOptional({ type: [String] })
	@IsOptional()
	@IsArray()
	@IsEmail({}, { each: true })
	cc?: string[];

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	@Trim()
	subject: string;

	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	body: string;
}
