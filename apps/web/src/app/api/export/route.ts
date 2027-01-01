import { connection } from 'next/server';
import { toCsv } from '@/lib/csv';
import { getTickets } from '@/lib/mock';
import { priorityLabels, statusLabels } from '@/lib/ticket';

// Route Handler потрібен, коли відповідь не сторінка, а файл
export async function GET(): Promise<Response> {
  await connection();
  const tickets = await getTickets();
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
