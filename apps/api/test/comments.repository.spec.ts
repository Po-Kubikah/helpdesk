import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { InMemoryCommentsRepository } from '../src/comments/in-memory-comments.repository.js';

mock.method(console, 'log', () => {});

test('стрічка коментарів: курсор веде до кінця без повторів', async () => {
  const comments = new InMemoryCommentsRepository();
  for (const ticketId of [1, 1, 2, 1]) {
    await comments.create({ ticketId, authorId: 1, text: 'т', createdAt: '' });
  }
  const first = await comments.findFeed(1, { limit: 2 });
  assert.deepEqual(
    first.items.map((c) => c.id),
    [1, 2],
  );
  const second = await comments.findFeed(1, {
    limit: 2,
    cursor: first.nextCursor ?? undefined,
  });
  assert.deepEqual(
    second.items.map((c) => c.id),
    [4],
  );
  assert.equal(second.nextCursor, null);
});
