// Стрічка коментарів порціями: npm run query:comments -w apps/api
import { prisma } from '../client.js';

const limit = 50;
const { ticketId } = await prisma.comment.findFirstOrThrow({
  orderBy: { id: 'desc' },
});

let cursor: number | undefined;
let portion = 0;
do {
  // Беремо на один запис більше: якщо він є, буде й наступна порція
  const rows = await prisma.comment.findMany({
    where: { ticketId, id: { gt: cursor } },
    orderBy: { id: 'asc' },
    take: limit + 1,
  });
  const items = rows.slice(0, limit);
  cursor = rows.length > limit ? items.at(-1)?.id : undefined;
  console.log(
    `Порція ${++portion}: ${items.length}, далі ${cursor ?? 'кінець'}`,
  );
} while (cursor);
await prisma.$disconnect();
