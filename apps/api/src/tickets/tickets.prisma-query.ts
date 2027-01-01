import type { Prisma } from '../generated/prisma/client.js';
import type { TicketSort, TicketsQuery } from './tickets.query.js';

// У пошуку LIKE знаки % і _ особливі, а користувач шукає їх буквально
const literal = (text: string) => text.replace(/[\\%_]/g, '\\$&');

export function buildWhere(
  query: Omit<TicketsQuery, 'page' | 'pageSize' | 'sort'>,
): Prisma.TicketWhereInput {
  const text = query.q && {
    contains: literal(query.q),
    mode: 'insensitive' as const,
  };
  return {
    authorId: query.authorId, // undefined: умову пропущено
    status: query.status,
    priority: query.priority,
    ...(query.tag && { tags: { some: { tag: { name: query.tag } } } }),
    ...(text && { OR: [{ title: text }, { description: text }] }),
  };
}

// Останнім завжди стоїть id: без нього однакові дати стрибають між сторінками
export function buildOrderBy(
  sort: TicketSort,
): Prisma.TicketOrderByWithRelationInput[] {
  const direction = sort.startsWith('-') ? 'desc' : 'asc';
  const field = sort.endsWith('priority') ? 'priority' : 'createdAt';
  return [{ [field]: direction }, { id: direction }];
}
