import { expect, test } from 'vitest';
import { newTicket } from '../../src/tickets/ticket.inputs.js';
import {
  canTransition,
  slaHours,
  STATUSES,
} from '../../src/tickets/ticket.model.js';

// Список записано вдруге навмисно: узятий із коду, він підтвердив би й помилку
const allowed = [
  'open → in_progress',
  'in_progress → resolved',
  'resolved → closed',
  'resolved → in_progress',
];

// 4 стани × 4 стани = 16 переходів
const all = STATUSES.flatMap((from) => STATUSES.map((to) => ({ from, to })));

test.each(all)('перехід $from → $to', ({ from, to }) => {
  expect(canTransition(from, to)).toBe(allowed.includes(`${from} → ${to}`));
});

test('критичну заявку розв’язують найшвидше', () => {
  expect(slaHours('critical')).toBe(2);
  expect(slaHours('critical') < slaHours('low')).toBe(true);
});

test('нова заявка відкрита й не має виконавця', () => {
  const now = new Date('2027-01-01T10:00:00Z');
  const ticket = newTicket({ title: 'Немає мережі', priority: 'low' }, 7, now);
  expect(ticket.status).toBe('open');
  expect(ticket.assigneeId).toBeNull();
  expect(ticket.authorId).toBe(7);
  expect(ticket.createdAt).toBe('2027-01-01T10:00:00.000Z');
});
