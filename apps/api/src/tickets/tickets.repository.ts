import type { Page } from '../common/page.js';
import type { Ticket, TicketStatus } from './ticket.model.js';
import type { TicketsQuery } from './tickets.query.js';

export interface StatusChange {
  id: number;
  from: TicketStatus;
  to: TicketStatus;
  assigneeId: number;
  userId: number; // хто змінює
  at: string;
}

// Що сервісу потрібно від сховища. Де лежать дані, сервіс не знає
export abstract class TicketsRepository {
  abstract findPage(query: TicketsQuery): Promise<Page<Ticket>>;
  abstract findById(id: number): Promise<Ticket | undefined>;
  abstract create(data: Omit<Ticket, 'id'>): Promise<Ticket>;
  abstract update(
    id: number,
    changes: Partial<Omit<Ticket, 'id'>>,
  ): Promise<Ticket | undefined>;
  // undefined: заявка вже не в стані from
  abstract changeStatus(change: StatusChange): Promise<Ticket | undefined>;
  abstract delete(id: number): Promise<boolean>;
}
