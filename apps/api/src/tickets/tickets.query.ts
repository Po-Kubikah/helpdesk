import type { Priority, TicketStatus } from './ticket.model.js';

export const TICKET_SORTS = [
  'createdAt',
  '-createdAt',
  'priority',
  '-priority',
] as const;
export type TicketSort = (typeof TICKET_SORTS)[number];

export interface TicketsQuery {
  page: number;
  pageSize: number;
  status?: TicketStatus;
  priority?: Priority;
  tag?: string;
  q?: string;
  sort: TicketSort;
  authorId?: number; // ставить сервіс, а не клієнт
}
