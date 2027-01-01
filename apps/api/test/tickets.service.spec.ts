import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import {
  ConflictException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { UpdateTicketDto } from '../src/tickets/dto/update-ticket.dto.js';
import { InMemoryTicketsRepository } from '../src/tickets/in-memory-tickets.repository.js';
import { TicketsService } from '../src/tickets/tickets.service.js';
import { UsersService } from '../src/users/users.service.js';

mock.method(console, 'log', () => {});
const clock = { now: () => new Date('2027-01-01T10:00:00Z') };
let service: TicketsService;

beforeEach(() => {
  service = new TicketsService(
    new InMemoryTicketsRepository(),
    new UsersService(),
    clock,
  );
});

test('create бере автора й час від сервера', async () => {
  const ticket = await service.create({ title: 'Тест', priority: 'low' }, 7);
  assert.equal(ticket.authorId, 7);
  assert.equal(ticket.createdAt, '2027-01-01T10:00:00.000Z');
});

test('невідомий номер: NotFoundException', async () => {
  await assert.rejects(service.findOne(999), NotFoundException);
  await assert.rejects(service.delete(999), NotFoundException);
});

test('closed → open: ConflictException, стан не змінюється', async () => {
  await service.changeStatus(1, 'in_progress');
  await service.changeStatus(1, 'resolved');
  await service.changeStatus(1, 'closed');
  await assert.rejects(service.changeStatus(1, 'open'), ConflictException);
  assert.equal((await service.findOne(1)).status, 'closed');
});

test('виконавцем не може бути студент', async () => {
  await assert.rejects(
    service.update(1, { assigneeId: 1 }),
    UnprocessableEntityException,
  );
  assert.equal((await service.update(1, { assigneeId: 2 })).assigneeId, 2);
});

test('сторінки не повторюють записів, фільтр рахує лише знайдені', async () => {
  for (let i = 0; i < 4; i++) {
    await service.create({ title: `Заявка ${i}`, priority: 'low' }, 1);
  }
  const query = { pageSize: 2, sort: '-createdAt' as const };
  const first = await service.findPage({ ...query, page: 1 });
  const second = await service.findPage({ ...query, page: 2 });
  const ids = [...first.items, ...second.items].map((t) => t.id);
  assert.equal(new Set(ids).size, 4);
  assert.equal(first.total, 5);

  const found = await service.findPage({ ...query, page: 1, q: 'ПРОЄКТОР' });
  assert.equal(found.total, 1);
});

test('PATCH не стирає полів, яких немає в запиті', async () => {
  await service.update(1, { assigneeId: 2 });
  // В екземплярі DTO непередане поле існує й дорівнює undefined
  const dto = plainToInstance(UpdateTicketDto, { title: 'Нова назва' });
  const ticket = await service.update(1, dto);
  assert.equal(ticket.title, 'Нова назва');
  assert.equal(ticket.assigneeId, 2);
});
