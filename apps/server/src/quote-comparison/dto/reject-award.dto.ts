import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString } from 'class-validator';

export class RejectAwardDto {
	@ApiProperty({ description: 'Reason for rejecting the award' })
	@IsString()
	@IsNotEmpty()
	reason: string;
}
