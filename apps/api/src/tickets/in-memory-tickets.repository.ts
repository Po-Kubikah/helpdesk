import { Injectable } from '@nestjs/common';
import { InMemoryRepository } from '../common/in-memory.repository.js';
import type { Page } from '../common/page.js';
import { newTicket } from './ticket.inputs.js';
import { PRIORITIES, type Ticket } from './ticket.model.js';
import type { TicketSort, TicketsQuery } from './tickets.query.js';
import type { StatusChange, TicketsRepository } from './tickets.repository.js';

function matches(ticket: Ticket, query: TicketsQuery): boolean {
  const text = `${ticket.title}\n${ticket.description ?? ''}`.toLowerCase();
  return (
    (query.authorId === undefined || ticket.authorId === query.authorId) &&
    (!query.status || ticket.status === query.status) &&
    (!query.priority || ticket.priority === query.priority) &&
    (!query.tag || ticket.tags.includes(query.tag)) &&
    (!query.q || text.includes(query.q.toLowerCase()))
  );
}

function comparator(sort: TicketSort): (a: Ticket, b: Ticket) => number {
  const sign = sort.startsWith('-') ? -1 : 1;
  const byPriority = sort.endsWith('priority');
  return (a, b) => {
    const order = byPriority
      ? PRIORITIES.indexOf(a.priority) - PRIORITIES.indexOf(b.priority)
      : a.createdAt.localeCompare(b.createdAt);
    return sign * (order || a.id - b.id); // за однакових значень вирішує номер
  };
}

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

  // Для тестів: службовий коментар пише лише PrismaTicketsRepository
  async changeStatus({
    id,
    from,
    to,
    assigneeId,
    at,
  }: StatusChange): Promise<Ticket | undefined> {
    const ticket = await this.findById(id);
    if (ticket?.status !== from) return undefined;
    return this.update(id, { status: to, assigneeId, updatedAt: at });
  }

  async findPage(query: TicketsQuery): Promise<Page<Ticket>> {
    const { page, pageSize, sort } = query;
    const found = (await this.findAll())
      .filter((ticket) => matches(ticket, query))
      .sort(comparator(sort));
    const start = (page - 1) * pageSize;
    return {
      items: found.slice(start, start + pageSize),
      page,
      pageSize,
      total: found.length,
    };
  }
}
