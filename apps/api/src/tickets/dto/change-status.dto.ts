import { ApiProperty } from '@nestjs/swagger';
import { IsIn } from 'class-validator';
import { STATUSES, type TicketStatus } from '../ticket.model.js';

export class ChangeStatusDto {
  @ApiProperty({ enum: STATUSES, enumName: 'TicketStatus' })
  @IsIn(STATUSES, { message: `Стан: ${STATUSES.join(', ')}` })
  status!: TicketStatus;
}
