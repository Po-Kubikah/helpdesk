import type { Ticket } from '../../src/tickets/ticket.model.js';

// У тесті видно лише поле, яке для нього важливе
export function buildTicket(changes: Partial<Ticket> = {}): Ticket {
  return {
    id: 1,
    title: 'Не працює проєктор',
    status: 'open',
    priority: 'high',
    tags: [],
    authorId: 1,
    assigneeId: null,
    createdAt: '2027-01-01T10:00:00.000Z',
    updatedAt: '2027-01-01T10:00:00.000Z',
    ...changes,
  };
}
