import assert from 'node:assert/strict';
import { mock, test } from 'node:test';
import { NotFoundException } from '@nestjs/common';
import { InMemoryTicketsRepository } from '../src/tickets/in-memory-tickets.repository.js';
import { TicketsService } from '../src/tickets/tickets.service.js';

mock.method(console, 'log', () => {});
const clock = { now: () => new Date('2027-01-01T10:00:00Z') };
const service = new TicketsService(new InMemoryTicketsRepository(), clock);

test('create бере автора й час від сервера', async () => {
  const ticket = await service.create({ title: 'Тест', priority: 'low' }, 7);
  assert.equal(ticket.authorId, 7);
  assert.equal(ticket.createdAt, '2027-01-01T10:00:00.000Z');
});

test('findOne для невідомого номера кидає NotFoundException', async () => {
  await assert.rejects(service.findOne(999), NotFoundException);
});
