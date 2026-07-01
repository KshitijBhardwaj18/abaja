import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class AddRevisionCommentDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	comments: string;
}
