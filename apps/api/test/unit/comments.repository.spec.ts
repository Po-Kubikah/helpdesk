import { expect, test, vi } from 'vitest';
import { InMemoryCommentsRepository } from '../../src/comments/in-memory-comments.repository.js';

vi.spyOn(console, 'log').mockImplementation(() => {});

test('стрічка коментарів: курсор веде до кінця без повторів', async () => {
  const comments = new InMemoryCommentsRepository();
  for (const ticketId of [1, 1, 2, 1]) {
    await comments.create({ ticketId, authorId: 1, text: 'т', createdAt: '' });
  }
  const first = await comments.findFeed(1, { limit: 2 });
  expect(first.items.map((c) => c.id)).toEqual([1, 2]);
  const second = await comments.findFeed(1, {
    limit: 2,
    cursor: first.nextCursor ?? undefined,
  });
  expect(second.items.map((c) => c.id)).toEqual([4]);
  expect(second.nextCursor).toBeNull();
});
