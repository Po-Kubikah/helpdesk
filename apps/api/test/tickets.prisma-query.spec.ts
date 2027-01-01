import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  buildOrderBy,
  buildWhere,
} from '../src/tickets/tickets.prisma-query.js';

test('сортування завжди закінчується унікальним id', () => {
  assert.deepEqual(buildOrderBy('-priority'), [
    { priority: 'desc' },
    { id: 'desc' },
  ]);
  assert.deepEqual(buildOrderBy('createdAt'), [
    { createdAt: 'asc' },
    { id: 'asc' },
  ]);
});

test('знаки % і _ у пошуку не стають шаблоном', () => {
  const title = { contains: '100\\%', mode: 'insensitive' };
  assert.deepEqual(buildWhere({ q: '100%' }).OR, [
    { title },
    { description: title },
  ]);
});
