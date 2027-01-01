import 'reflect-metadata';
import { expect, test } from 'vitest';
import { validateEnv } from '../../src/config/env.js';

const DATABASE_URL = 'postgresql://user:pass@localhost:5432/db';
const JWT_SECRET = 'x'.repeat(32);
const valid = { DATABASE_URL, JWT_SECRET };

test('порт за замовчуванням і перетворення на число', () => {
  expect(validateEnv(valid).PORT).toBe(3000);
  expect(validateEnv({ ...valid, PORT: '4000' }).PORT).toBe(4000);
});

test('без адреси бази або з хибним портом запуск неможливий', () => {
  expect(() => validateEnv({ JWT_SECRET })).toThrow(/DATABASE_URL/);
  expect(() => validateEnv({ ...valid, PORT: 'abc' })).toThrow(/PORT/);
});

test('короткий ключ підпису не приймаємо і не показуємо', () => {
  const run = () => validateEnv({ DATABASE_URL, JWT_SECRET: 'короткий' });
  expect(run).toThrow(/JWT_SECRET/);
  expect(run).not.toThrow(/короткий/);
});
