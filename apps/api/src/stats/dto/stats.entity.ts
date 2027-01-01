import { ApiProperty } from '@nestjs/swagger';
import type { Priority, TicketStatus } from '../../tickets/ticket.model.js';

const counts = {
  type: 'object',
  additionalProperties: { type: 'integer' },
} as const;

export class StatsEntity {
  total!: number;

  @ApiProperty(counts)
  byStatus!: Record<TicketStatus, number>;

  @ApiProperty(counts)
  byPriority!: Record<Priority, number>;
}
