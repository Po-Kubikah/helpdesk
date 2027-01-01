import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import {
  ConflictException,
  ForbiddenException,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { SecurityLog } from '../src/common/security-log.js';
import { UpdateTicketDto } from '../src/tickets/dto/update-ticket.dto.js';
import { InMemoryTicketsRepository } from '../src/tickets/in-memory-tickets.repository.js';
import { TicketEvents } from '../src/tickets/ticket-events.js';
import { TicketsService } from '../src/tickets/tickets.service.js';
import { admin, student, teacher, usersStub } from './users.stub.js';

mock.method(console, 'log', () => {});
const clock = { now: () => new Date('2027-01-01T10:00:00Z') };
let service: TicketsService;
let events: TicketEvents;

beforeEach(() => {
  events = new TicketEvents();
  service = new TicketsService(
    new InMemoryTicketsRepository(),
    usersStub,
    events,
    new SecurityLog(),
    clock,
  );
});

test('create бере автора й час від сервера', async () => {
  const ticket = await service.create({ title: 'Тест', priority: 'low' }, 7);
  assert.equal(ticket.authorId, 7);
  assert.equal(ticket.createdAt, '2027-01-01T10:00:00.000Z');
});

test('невідомий номер: NotFoundException', async () => {
  await assert.rejects(service.findOne(999, admin), NotFoundException);
  await assert.rejects(service.delete(999), NotFoundException);
});

test('closed → open: ConflictException, стан не змінюється', async () => {
  await service.changeStatus(1, 'in_progress', admin);
  await service.changeStatus(1, 'resolved', admin);
  await service.changeStatus(1, 'closed', admin);
  await assert.rejects(
    service.changeStatus(1, 'open', admin),
    ConflictException,
  );
  assert.equal((await service.findOne(1, admin)).status, 'closed');
});

test('виконавцем не може бути студент', async () => {
  await assert.rejects(
    service.update(1, { assigneeId: 1 }, admin),
    UnprocessableEntityException,
  );
  assert.equal(
    (await service.update(1, { assigneeId: 2 }, admin)).assigneeId,
    2,
  );
});

test('сторінки не повторюють записів, фільтр рахує лише знайдені', async () => {
  for (let i = 0; i < 4; i++) {
    await service.create({ title: `Заявка ${i}`, priority: 'low' }, 1);
  }
  const query = { pageSize: 2, sort: '-createdAt' as const };
  const first = await service.findPage({ ...query, page: 1 }, admin);
  const second = await service.findPage({ ...query, page: 2 }, admin);
  const ids = [...first.items, ...second.items].map((t) => t.id);
  assert.equal(new Set(ids).size, 4);
  assert.equal(first.total, 5);

  const found = await service.findPage(
    { ...query, page: 1, q: 'ПРОЄКТОР' },
    admin,
  );
  assert.equal(found.total, 1);
});

test('PATCH не стирає полів, яких немає в запиті', async () => {
  await service.update(1, { assigneeId: 2 }, admin);
  // В екземплярі DTO непередане поле існує й дорівнює undefined
  const dto = plainToInstance(UpdateTicketDto, { title: 'Нова назва' });
  const ticket = await service.update(1, dto, admin);
  assert.equal(ticket.title, 'Нова назва');
  assert.equal(ticket.assigneeId, 2);
});

test('подія приходить лише після справжньої зміни', async () => {
  const seen: number[] = [];
  events.changed.subscribe((id) => seen.push(id));
  await service.changeStatus(1, 'in_progress', admin);
  await assert.rejects(
    service.changeStatus(1, 'open', admin),
    ConflictException,
  );
  assert.deepEqual(seen, [1]);
});

test('студент бачить і змінює лише своє', async () => {
  const foreign = await service.create({ title: 'Чужа', priority: 'low' }, 4);
  const { id } = foreign;
  // 404, а не 403: чужинцеві не підтверджуємо, що заявка існує
  await assert.rejects(service.findOne(id, student), NotFoundException);
  await assert.rejects(service.update(id, {}, student), NotFoundException);

  const query = { page: 1, pageSize: 10, sort: '-createdAt' as const };
  assert.equal((await service.findPage(query, student)).total, 1);
  assert.equal((await service.findPage(query, teacher)).total, 2);
});

test('автор виправляє заявку, доки її не взяли в роботу', async () => {
  await service.update(1, { title: 'Уточнено' }, student);
  await assert.rejects(
    service.update(1, { assigneeId: 2 }, student),
    ForbiddenException,
  );
  await service.changeStatus(1, 'in_progress', teacher);
  await assert.rejects(
    service.update(1, { title: 'Пізно' }, student),
    ForbiddenException,
  );
});

test('хто взяв вільну заявку, той її й веде', async () => {
  const taken = await service.changeStatus(1, 'in_progress', teacher);
  assert.equal(taken.assigneeId, teacher.id);
  const colleague = { ...teacher, id: 20 };
  await assert.rejects(
    service.changeStatus(1, 'resolved', colleague),
    ForbiddenException,
  );
  await service.changeStatus(1, 'resolved', admin);
});
