import { beforeEach, expect, test, vi } from 'vitest';
import {
  ConflictException,
  ForbiddenException,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { SecurityLog } from '../../src/common/security-log.js';
import { UpdateTicketDto } from '../../src/tickets/dto/update-ticket.dto.js';
import { InMemoryTicketsRepository } from '../../src/tickets/in-memory-tickets.repository.js';
import { TicketEvents } from '../../src/tickets/ticket-events.js';
import { TicketsService } from '../../src/tickets/tickets.service.js';
import { admin, student, teacher, usersStub } from '../helpers/users.js';

vi.spyOn(console, 'log').mockImplementation(() => {});
Logger.overrideLogger(false);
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
  expect(ticket.authorId).toBe(7);
  expect(ticket.createdAt).toBe('2027-01-01T10:00:00.000Z');
});

test('невідомий номер: NotFoundException', async () => {
  await expect(service.findOne(999, admin)).rejects.toThrow(NotFoundException);
  await expect(service.delete(999)).rejects.toThrow(NotFoundException);
});

test('closed → open: ConflictException, стан не змінюється', async () => {
  await service.changeStatus(1, 'in_progress', admin);
  await service.changeStatus(1, 'resolved', admin);
  await service.changeStatus(1, 'closed', admin);
  await expect(service.changeStatus(1, 'open', admin)).rejects.toThrow(
    ConflictException,
  );
  expect((await service.findOne(1, admin)).status).toBe('closed');
});

test('виконавцем не може бути студент', async () => {
  await expect(service.update(1, { assigneeId: 1 }, admin)).rejects.toThrow(
    UnprocessableEntityException,
  );
  expect((await service.update(1, { assigneeId: 2 }, admin)).assigneeId).toBe(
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
  expect(new Set(ids).size).toBe(4);
  expect(first.total).toBe(5);

  const found = await service.findPage(
    { ...query, page: 1, q: 'ПРОЄКТОР' },
    admin,
  );
  expect(found.total).toBe(1);
});

test('PATCH не стирає полів, яких немає в запиті', async () => {
  await service.update(1, { assigneeId: 2 }, admin);
  // В екземплярі DTO непередане поле існує й дорівнює undefined
  const dto = plainToInstance(UpdateTicketDto, { title: 'Нова назва' });
  const ticket = await service.update(1, dto, admin);
  expect(ticket.title).toBe('Нова назва');
  expect(ticket.assigneeId).toBe(2);
});

test('подія приходить лише після справжньої зміни', async () => {
  const seen: number[] = [];
  events.changed.subscribe((id) => seen.push(id));
  await service.changeStatus(1, 'in_progress', admin);
  await expect(service.changeStatus(1, 'open', admin)).rejects.toThrow(
    ConflictException,
  );
  expect(seen).toEqual([1]);
});

test('студент бачить і змінює лише своє', async () => {
  const foreign = await service.create({ title: 'Чужа', priority: 'low' }, 4);
  const { id } = foreign;
  // 404, а не 403: чужинцеві не підтверджуємо, що заявка існує
  await expect(service.findOne(id, student)).rejects.toThrow(NotFoundException);
  await expect(service.update(id, {}, student)).rejects.toThrow(
    NotFoundException,
  );

  const query = { page: 1, pageSize: 10, sort: '-createdAt' as const };
  expect((await service.findPage(query, student)).total).toBe(1);
  expect((await service.findPage(query, teacher)).total).toBe(2);
});

test('автор виправляє заявку, доки її не взяли в роботу', async () => {
  await service.update(1, { title: 'Уточнено' }, student);
  await expect(service.update(1, { assigneeId: 2 }, student)).rejects.toThrow(
    ForbiddenException,
  );
  await service.changeStatus(1, 'in_progress', teacher);
  await expect(service.update(1, { title: 'Пізно' }, student)).rejects.toThrow(
    ForbiddenException,
  );
});

test('хто взяв вільну заявку, той її й веде', async () => {
  const taken = await service.changeStatus(1, 'in_progress', teacher);
  expect(taken.assigneeId).toBe(teacher.id);
  const colleague = { ...teacher, id: 20 };
  await expect(service.changeStatus(1, 'resolved', colleague)).rejects.toThrow(
    ForbiddenException,
  );
  await service.changeStatus(1, 'resolved', admin);
});
