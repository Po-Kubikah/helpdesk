import { Type } from 'class-transformer';
import { IsIn, IsInt, IsString, Max, MaxLength, Min } from 'class-validator';
import { Trim } from '../../common/trim.js';
import { IfPresent } from '../../common/validation.js';
import {
  PRIORITIES,
  type Priority,
  STATUSES,
  type TicketStatus,
} from '../ticket.model.js';
import {
  TICKET_SORTS,
  type TicketSort,
  type TicketsQuery,
} from '../tickets.query.js';

// У рядку запиту все є текстом, тому числа перетворює @Type
export class TicketsQueryDto implements TicketsQuery {
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page: number = 1;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(50)
  pageSize: number = 10;

  @IfPresent()
  @IsIn(STATUSES)
  status?: TicketStatus;

  @IfPresent()
  @IsIn(PRIORITIES)
  priority?: Priority;

  @IfPresent()
  @IsString()
  @MaxLength(30)
  tag?: string;

  @IfPresent()
  @Trim()
  @IsString()
  @MaxLength(100)
  q?: string;

  @IsIn(TICKET_SORTS)
  sort: TicketSort = '-createdAt';
}
