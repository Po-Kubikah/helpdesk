// Статистика: рахує база, а не JavaScript. npm run query:stats -w apps/api
import { prisma } from '../client.js';

const byStatus = await prisma.ticket.groupBy({
  by: ['status'],
  _count: { _all: true },
  orderBy: { status: 'asc' },
});
const oldest = await prisma.ticket.aggregate({
  where: { status: { in: ['open', 'in_progress'] } },
  _count: { _all: true },
  _min: { createdAt: true },
});
const assignees = await prisma.user.findMany({
  where: { assigned: { some: {} } },
  select: { name: true, _count: { select: { assigned: true } } },
  orderBy: { assigned: { _count: 'desc' } },
  take: 5,
});

console.table(
  byStatus.map((row) => ({ status: row.status, count: row._count._all })),
);
console.log('Не закрито:', oldest._count._all);
console.log('Найстаріша з них:', oldest._min.createdAt?.toISOString());
console.table(
  assignees.map((user) => ({ name: user.name, count: user._count.assigned })),
);
await prisma.$disconnect();
