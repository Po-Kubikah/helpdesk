import assert from 'node:assert/strict';
import { test } from 'node:test';
import { newTicket } from '../src/tickets/ticket.inputs.js';
import {
  canTransition,
  slaHours,
  type TicketStatus,
} from '../src/tickets/ticket.model.js';

const cases: [TicketStatus, TicketStatus, boolean][] = [
  ['open', 'in_progress', true],
  ['in_progress', 'resolved', true],
  ['resolved', 'closed', true],
  ['resolved', 'in_progress', true],
  ['open', 'resolved', false],
  ['closed', 'open', false],
];

for (const [from, to, expected] of cases) {
  test(`${from} → ${to}: ${expected ? 'дозволено' : 'заборонено'}`, () => {
    assert.equal(canTransition(from, to), expected);
  });
}

test('критичну заявку розв’язують найшвидше', () => {
  assert.equal(slaHours('critical'), 2);
  assert.ok(slaHours('critical') < slaHours('low'));
});

test('нова заявка відкрита й не має виконавця', () => {
  const now = new Date('2027-01-01T10:00:00Z');
  const ticket = newTicket({ title: 'Немає мережі', priority: 'low' }, 7, now);
  assert.equal(ticket.status, 'open');
  assert.equal(ticket.assigneeId, null);
  assert.equal(ticket.authorId, 7);
  assert.equal(ticket.createdAt, '2027-01-01T10:00:00.000Z');
});
