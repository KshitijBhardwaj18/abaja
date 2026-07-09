import { ApiProperty } from '@nestjs/swagger';
import { EmailActionTag, QuoteReviewStatus } from '@repo/db';
import {
	IsBoolean,
	IsEnum,
	IsOptional,
	IsUUID,
	ValidateIf,
} from 'class-validator';

export class UpdateInboxDto {
	@ApiProperty({ enum: EmailActionTag, required: false })
	@IsEnum(EmailActionTag)
	@IsOptional()
	actionTag?: EmailActionTag;

	@ApiProperty({ enum: QuoteReviewStatus, required: false })
	@IsEnum(QuoteReviewStatus)
	@IsOptional()
	reviewStatus?: QuoteReviewStatus;

	@ApiProperty({ required: false, nullable: true })
	@ValidateIf((_, value) => value !== null)
	@IsUUID()
	@IsOptional()
	matchedRfqSupplierId?: string | null;

	@ApiProperty({ required: false })
	@IsBoolean()
	@IsOptional()
	isRead?: boolean;
}
