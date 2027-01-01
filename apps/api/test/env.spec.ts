import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateEnv } from '../src/config/env.js';

const DATABASE_URL = 'postgresql://user:pass@localhost:5432/db';

test('порт за замовчуванням і перетворення на число', () => {
  assert.equal(validateEnv({ DATABASE_URL }).PORT, 3000);
  assert.equal(validateEnv({ DATABASE_URL, PORT: '4000' }).PORT, 4000);
});

test('без адреси бази або з хибним портом запуск неможливий', () => {
  assert.throws(() => validateEnv({}), /DATABASE_URL/);
  assert.throws(() => validateEnv({ DATABASE_URL, PORT: 'abc' }), /PORT/);
});
