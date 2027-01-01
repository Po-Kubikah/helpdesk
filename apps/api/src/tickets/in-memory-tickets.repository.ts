import { Injectable } from '@nestjs/common';
import { InMemoryRepository } from '../common/in-memory.repository.js';
import { newTicket } from './ticket.inputs.js';
import type { Ticket } from './ticket.model.js';
import type { TicketsRepository } from './tickets.repository.js';

@Injectable()
export class InMemoryTicketsRepository
  extends InMemoryRepository<Ticket>
  implements TicketsRepository
{
  constructor() {
    super();
    // Перша заявка, щоб список не був порожнім
    void this.create(
      newTicket(
        { title: 'Не працює проєктор', priority: 'high', tags: ['техніка'] },
        1,
        new Date(),
      ),
    );
  }
}
