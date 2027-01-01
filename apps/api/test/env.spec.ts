import 'reflect-metadata';
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { validateEnv } from '../src/config/env.js';

const DATABASE_URL = 'postgresql://user:pass@localhost:5432/db';
const JWT_SECRET = 'x'.repeat(32);
const valid = { DATABASE_URL, JWT_SECRET };

test('порт за замовчуванням і перетворення на число', () => {
  assert.equal(validateEnv(valid).PORT, 3000);
  assert.equal(validateEnv({ ...valid, PORT: '4000' }).PORT, 4000);
});

test('без адреси бази або з хибним портом запуск неможливий', () => {
  assert.throws(() => validateEnv({ JWT_SECRET }), /DATABASE_URL/);
  assert.throws(() => validateEnv({ ...valid, PORT: 'abc' }), /PORT/);
});

test('короткий ключ підпису не приймаємо і не показуємо', () => {
  const run = () => validateEnv({ DATABASE_URL, JWT_SECRET: 'короткий' });
  assert.throws(run, (error: Error) => {
    assert.match(error.message, /JWT_SECRET/);
    assert.doesNotMatch(error.message, /короткий/);
    return true;
  });
});
