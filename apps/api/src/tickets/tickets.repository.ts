import type { Ticket } from './ticket.model.js';

// Що сервісу потрібно від сховища. Де лежать дані, сервіс не знає
export abstract class TicketsRepository {
  abstract findAll(): Promise<Ticket[]>;
  abstract findById(id: number): Promise<Ticket | undefined>;
  abstract create(data: Omit<Ticket, 'id'>): Promise<Ticket>;
}
