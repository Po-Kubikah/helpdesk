import type { Ticket } from './ticket.model.js';

// Що надсилає автор заявки. Поля status тут немає навмисно
export type CreateTicketInput = Pick<Ticket, 'title' | 'priority'> &
  Partial<Pick<Ticket, 'description' | 'tags'>>;

// Що можна змінити потім. Стан змінює окрема дія з перевіркою переходу
export type UpdateTicketInput = Partial<
  Pick<Ticket, 'title' | 'description' | 'priority' | 'tags' | 'assigneeId'>
>;

// Доповнює дані автора тим, що визначає сервер
export function newTicket(
  input: CreateTicketInput,
  authorId: number,
  now: Date,
): Omit<Ticket, 'id'> {
  const time = now.toISOString();
  return {
    title: input.title,
    description: input.description,
    priority: input.priority,
    tags: input.tags ?? [],
    status: 'open',
    authorId,
    assigneeId: null,
    createdAt: time,
    updatedAt: time,
  };
}
