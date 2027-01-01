import { IsIn } from 'class-validator';
import { STATUSES, type TicketStatus } from '../ticket.model.js';

export class ChangeStatusDto {
  @IsIn(STATUSES, { message: `Стан: ${STATUSES.join(', ')}` })
  status!: TicketStatus;
}
