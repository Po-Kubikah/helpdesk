import { describe, expect, test } from 'vitest';
import {
  canChangeStatus,
  canEdit,
  canRead,
} from '../../src/tickets/ticket.policy.js';
import { buildTicket } from '../helpers/build-ticket.js';
import { admin, student, teacher } from '../helpers/users.js';

const own = buildTicket({ authorId: student.id });
const foreign = buildTicket({ authorId: 99 });

test('читати: студент своє, решта все', () => {
  expect(canRead(student, own)).toBe(true);
  expect(canRead(student, foreign)).toBe(false);
  expect(canRead(teacher, foreign)).toBe(true);
  expect(canRead(admin, foreign)).toBe(true);
});

describe('виправляти', () => {
  test('автор може, лише доки заявка відкрита', () => {
    const taken = { ...own, status: 'in_progress' as const };
    expect(canEdit(student, own, { title: 'Нова' })).toBe(true);
    expect(canEdit(student, taken, { title: 'Нова' })).toBe(false);
    expect(canEdit(admin, taken, { title: 'Нова' })).toBe(true);
  });

  test('виконавця призначає лише адміністратор', () => {
    expect(canEdit(student, own, { assigneeId: 2 })).toBe(false);
    expect(canEdit(student, own, { assigneeId: null })).toBe(false);
    expect(canEdit(admin, own, { assigneeId: 2 })).toBe(true);
  });
});

test.each([
  ['вільна', null, true],
  ['своя', teacher.id, true],
  ['чужа', 99, false],
])('стан змінює викладач: %s заявка', (_name, assigneeId, expected) => {
  const ticket = buildTicket({ assigneeId });
  expect(canChangeStatus(teacher, ticket)).toBe(expected);
  expect(canChangeStatus(admin, ticket)).toBe(true);
  expect(canChangeStatus(student, ticket)).toBe(false);
});
