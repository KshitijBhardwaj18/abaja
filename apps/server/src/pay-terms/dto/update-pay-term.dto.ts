import { PartialType } from '@nestjs/swagger';
import { CreatePayTermDto } from './create-pay-term.dto';

export class UpdatePayTermDto extends PartialType(CreatePayTermDto) {}
