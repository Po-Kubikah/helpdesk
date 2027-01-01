import { cacheLife, cacheTag } from 'next/cache';
import { getTickets } from './mock';
import type { TicketStatus } from './ticket';

export interface Stats {
  total: number;
  byStatus: Record<TicketStatus, number>;
}

// Результат зберігається, тому рахуємо не під час кожного запиту
export async function getStats(): Promise<Stats> {
  'use cache';
  cacheLife('minutes');
  cacheTag('stats'); // за цією назвою кеш можна скинути

  const byStatus = { open: 0, in_progress: 0, resolved: 0, closed: 0 };
  const tickets = await getTickets();
  for (const ticket of tickets) byStatus[ticket.status] += 1;
  console.log('Статистику пораховано заново');
  return { total: tickets.length, byStatus };
}
