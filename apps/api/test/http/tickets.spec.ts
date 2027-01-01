import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import type { Ticket } from '../../src/tickets/ticket.model.js';
import { TestApp } from './app.js';

let app: TestApp;
beforeAll(async () => {
  app = await TestApp.start();
});
beforeEach(() => app.clean());
afterAll(() => app.stop());

const valid = { title: 'Не друкує принтер', priority: 'medium' };

test('201: заявку створено, автора визначив сервер', async () => {
  const student = await app.as('student');
  const res = await student('post', '/tickets').send(valid);
  const ticket = res.body as Ticket;
  expect(res.status).toBe(201);
  expect(ticket).toMatchObject({ ...valid, authorId: student.id });
  expect(res.headers.location).toBe(`/api/v1/tickets/${ticket.id}`);

  const saved = await app.prisma.ticket.findUnique({
    where: { id: ticket.id },
  });
  expect(saved?.title).toBe(valid.title);
});

test('401: без токена, з номером запиту й типом problem+json', async () => {
  const res = await app.send('get', '/tickets');
  expect(res.status).toBe(401);
  expect(res.type).toBe('application/problem+json');
  expect(res.body).toHaveProperty('requestId');
});

test.each([
  ['порожня назва', { ...valid, title: '  ' }, 'title'],
  ['невідомий пріоритет', { ...valid, priority: 'urgent' }, 'priority'],
  ['чужий автор', { ...valid, authorId: 1 }, 'authorId'],
])('422: %s', async (_name, body, field) => {
  const student = await app.as('student');
  const res = await student('post', '/tickets').send(body);
  expect(res.status).toBe(422);
  const { errors } = res.body as { errors: { field: string }[] };
  expect(errors.map((error) => error.field)).toContain(field);
  expect(await app.prisma.ticket.count()).toBe(0);
});

test('404: чужу заявку студент не читає й не змінює', async () => {
  const owner = await app.as('student', 'owner');
  const stranger = await app.as('student', 'stranger');
  const id = await app.addTicket(owner.id);

  const read = await stranger('get', `/tickets/${id}`);
  const edit = await stranger('patch', `/tickets/${id}`).send({ title: 'Моя' });
  const unknown = await stranger('get', '/tickets/999');
  expect([read.status, edit.status, unknown.status]).toEqual([404, 404, 404]);

  const list = await stranger('get', '/tickets');
  expect(list.body).toMatchObject({ items: [], total: 0 });
});

test('403: студент не змінює стан і не видаляє навіть своє', async () => {
  const student = await app.as('student');
  const id = await app.addTicket(student.id);
  const status = await student('post', `/tickets/${id}/status`).send({
    status: 'in_progress',
  });
  const remove = await student('delete', `/tickets/${id}`);
  expect([status.status, remove.status]).toEqual([403, 403]);
});

test('409: перехід заборонено, відповідь підказує дозволені', async () => {
  const teacher = await app.as('teacher');
  const id = await app.addTicket(teacher.id);
  const res = await teacher('post', `/tickets/${id}/status`).send({
    status: 'closed',
  });
  expect(res.status).toBe(409);
  expect(res.body).toHaveProperty('allowed', ['in_progress']);
});

test('стан змінює лише один із чотирьох одночасних запитів', async () => {
  const admin = await app.as('admin');
  const id = await app.addTicket(admin.id);
  const responses = await Promise.all(
    Array.from({ length: 4 }, () =>
      admin('post', `/tickets/${id}/status`).send({ status: 'in_progress' }),
    ),
  );
  const codes = responses.map((res) => res.status).sort();
  expect(codes).toEqual([200, 409, 409, 409]);
  expect(await app.prisma.comment.count()).toBe(1);
});

test('204: адміністратор видаляє заявку разом із коментарями', async () => {
  const admin = await app.as('admin');
  const id = await app.addTicket(admin.id);
  await admin('post', `/tickets/${id}/comments`).send({ text: 'Готово' });
  expect((await admin('delete', `/tickets/${id}`)).status).toBe(204);
  expect(await app.prisma.comment.count()).toBe(0);
});
