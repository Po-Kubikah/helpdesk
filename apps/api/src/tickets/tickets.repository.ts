import type { Page } from '../common/page.js';
import type { Ticket } from './ticket.model.js';
import type { TicketsQuery } from './tickets.query.js';

// Що сервісу потрібно від сховища. Де лежать дані, сервіс не знає
export abstract class TicketsRepository {
  abstract findPage(query: TicketsQuery): Promise<Page<Ticket>>;
  abstract findById(id: number): Promise<Ticket | undefined>;
  abstract create(data: Omit<Ticket, 'id'>): Promise<Ticket>;
  abstract update(
    id: number,
    changes: Partial<Omit<Ticket, 'id'>>,
  ): Promise<Ticket | undefined>;
  abstract delete(id: number): Promise<boolean>;
}
