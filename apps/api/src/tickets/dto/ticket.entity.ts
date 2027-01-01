import { ApiProperty } from '@nestjs/swagger';
import {
  PRIORITIES,
  type Priority,
  STATUSES,
  type Ticket,
  type TicketStatus,
} from '../ticket.model.js';

// Плагін описує клас, а інтерфейс Ticket після компіляції зникає
export class TicketEntity implements Ticket {
  id!: number;
  title!: string;
  description?: string;

  @ApiProperty({ enum: STATUSES, enumName: 'TicketStatus' })
  status!: TicketStatus;

  @ApiProperty({ enum: PRIORITIES, enumName: 'Priority' })
  priority!: Priority;

  tags!: string[];
  authorId!: number;

  @ApiProperty({ type: 'integer', nullable: true })
  assigneeId!: number | null;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;

  @ApiProperty({ format: 'date-time' })
  updatedAt!: string;
}

export class TicketPageEntity {
  items!: TicketEntity[];
  page!: number;
  pageSize!: number;
  total!: number;
}
