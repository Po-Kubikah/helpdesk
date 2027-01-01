import { api, unwrap } from '@/lib/api';
import { toCsv } from '@/lib/csv';
import { priorityLabels, statusLabels, type Ticket } from '@/lib/ticket';

// API віддає щонайбільше 50 заявок за раз, тому читаємо сторінку за сторінкою
async function loadAll(): Promise<Ticket[]> {
  const tickets: Ticket[] = [];
  for (let page = 1; ; page++) {
    const { items, total } = await unwrap(
      api.GET('/tickets', {
        params: { query: { page, pageSize: 50, sort: 'createdAt' } },
        cache: 'no-store',
      }),
    );
    tickets.push(...items);
    if (items.length === 0 || tickets.length >= total) return tickets;
  }
}

// Route Handler потрібен, коли відповідь не сторінка, а файл
export async function GET(): Promise<Response> {
  const tickets = await loadAll();
  const csv = toCsv([
    ['№', 'Назва', 'Стан', 'Пріоритет', 'Створено'],
    ...tickets.map((ticket) => [
      ticket.id,
      ticket.title,
      statusLabels[ticket.status],
      priorityLabels[ticket.priority],
      ticket.createdAt,
    ]),
  ]);
  return new Response(csv, {
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="tickets.csv"',
    },
  });
}
