import { PartialType } from '@nestjs/mapped-types';
import { IsInt, IsPositive, ValidateIf } from 'class-validator';
import type { UpdateTicketInput } from '../ticket.inputs.js';
import { CreateTicketDto } from './create-ticket.dto.js';

// Ті самі правила, але жодне поле не обов'язкове. Поля status тут немає
export class UpdateTicketDto
  extends PartialType(CreateTicketDto, { skipNullProperties: false })
  implements UpdateTicketInput
{
  // null знімає виконавця
  @ValidateIf((_dto, value) => value !== undefined && value !== null)
  @IsInt()
  @IsPositive()
  assigneeId?: number | null;
}
