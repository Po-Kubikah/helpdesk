import { beforeEach, expect, test, vi } from 'vitest';
import { InMemoryRepository } from '../../src/common/in-memory.repository.js';

interface Note {
  readonly id: number;
  text: string;
}

const log = vi.spyOn(console, 'log').mockImplementation(() => {});
let notes: InMemoryRepository<Note>;

beforeEach(() => {
  notes = new InMemoryRepository<Note>();
  log.mockClear();
});

test('create видає номери по черзі', async () => {
  expect(await notes.create({ text: 'а' })).toEqual({ id: 1, text: 'а' });
  expect(await notes.create({ text: 'б' })).toEqual({ id: 2, text: 'б' });
  expect((await notes.findAll()).length).toBe(2);
});

test('update змінює поле й лишає номер', async () => {
  await notes.create({ text: 'а' });
  await notes.update(1, { text: 'б' });
  expect(await notes.findById(1)).toEqual({ id: 1, text: 'б' });
});

test('невідомий номер: undefined або false', async () => {
  expect(await notes.findById(99)).toBeUndefined();
  expect(await notes.update(99, { text: 'б' })).toBeUndefined();
  expect(await notes.delete(99)).toBe(false);
});

test('delete прибирає запис', async () => {
  await notes.create({ text: 'а' });
  expect(await notes.delete(1)).toBe(true);
  expect(await notes.findById(1)).toBeUndefined();
});

test('декоратор logCall записує виклик методу', async () => {
  await notes.create({ text: 'а' });
  expect(log.mock.calls[0]).toEqual(['[виклик] InMemoryRepository.create']);
});
