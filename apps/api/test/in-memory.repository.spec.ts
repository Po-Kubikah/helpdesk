import assert from 'node:assert/strict';
import { beforeEach, mock, test } from 'node:test';
import { InMemoryRepository } from '../src/common/in-memory.repository.js';

interface Note {
  readonly id: number;
  text: string;
}

const log = mock.method(console, 'log', () => {});
let notes: InMemoryRepository<Note>;

beforeEach(() => {
  notes = new InMemoryRepository<Note>();
  log.mock.resetCalls();
});

test('create видає номери по черзі', async () => {
  assert.deepEqual(await notes.create({ text: 'а' }), { id: 1, text: 'а' });
  assert.deepEqual(await notes.create({ text: 'б' }), { id: 2, text: 'б' });
  assert.equal((await notes.findAll()).length, 2);
});

test('update змінює поле й лишає номер', async () => {
  await notes.create({ text: 'а' });
  await notes.update(1, { text: 'б' });
  assert.deepEqual(await notes.findById(1), { id: 1, text: 'б' });
});

test('невідомий номер: undefined або false', async () => {
  assert.equal(await notes.findById(99), undefined);
  assert.equal(await notes.update(99, { text: 'б' }), undefined);
  assert.equal(await notes.delete(99), false);
});

test('delete прибирає запис', async () => {
  await notes.create({ text: 'а' });
  assert.equal(await notes.delete(1), true);
  assert.equal(await notes.findById(1), undefined);
});

test('декоратор logCall записує виклик методу', async () => {
  await notes.create({ text: 'а' });
  assert.deepEqual(log.mock.calls[0]?.arguments, [
    '[виклик] InMemoryRepository.create',
  ]);
});
