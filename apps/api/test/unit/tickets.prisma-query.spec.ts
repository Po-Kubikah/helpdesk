import { expect, test } from 'vitest';
import {
  buildOrderBy,
  buildWhere,
} from '../../src/tickets/tickets.prisma-query.js';

test('сортування завжди закінчується унікальним id', () => {
  expect(buildOrderBy('-priority')).toEqual([
    { priority: 'desc' },
    { id: 'desc' },
  ]);
  expect(buildOrderBy('createdAt')).toEqual([
    { createdAt: 'asc' },
    { id: 'asc' },
  ]);
});

test('знаки % і _ у пошуку не стають шаблоном', () => {
  const title = { contains: '100\\%', mode: 'insensitive' };
  expect(buildWhere({ q: '100%' }).OR).toEqual([
    { title },
    { description: title },
  ]);
});
