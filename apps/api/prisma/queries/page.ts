// Сторінки заявок: npm run query:page -w apps/api -- 1
import {
  buildOrderBy,
  buildWhere,
} from '../../src/tickets/tickets.prisma-query.js';
import { prisma } from '../client.js';

const page = Number(process.argv[2] ?? 1);
const pageSize = 10;
const where = buildWhere({ q: 'принтер', status: 'open' });

const started = performance.now();
const [items, total] = await prisma.$transaction([
  prisma.ticket.findMany({
    where,
    orderBy: buildOrderBy('-createdAt'),
    skip: (page - 1) * pageSize,
    take: pageSize,
  }),
  prisma.ticket.count({ where }),
]);
const ms = (performance.now() - started).toFixed(1);

console.table(
  items.map(({ id, title, createdAt }) => ({ id, title, createdAt })),
);
console.log({ page, pageSize, total, ms });
await prisma.$disconnect();
