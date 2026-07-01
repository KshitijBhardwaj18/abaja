import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class ReturnPoDto {
	@ApiProperty()
	@IsString()
	@IsNotEmpty()
	reason: string;
}
