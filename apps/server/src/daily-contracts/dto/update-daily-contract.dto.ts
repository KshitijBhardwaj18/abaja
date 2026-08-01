import { PartialType } from '@nestjs/swagger';
import { CreateDailyContractDto } from './create-daily-contract.dto';

export class UpdateDailyContractDto extends PartialType(
	CreateDailyContractDto
) {}
