import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  InMemoryLoginAttempts,
  WINDOW_SECONDS,
} from '../src/auth/login-attempts.js';

test('спроби рахуються окремо для кожної пошти й зникають із вікном', async () => {
  let now = new Date('2027-01-01T10:00:00Z');
  const attempts = new InMemoryLoginAttempts({ now: () => now });
  assert.equal(await attempts.add('a@example.com'), 1);
  assert.equal(await attempts.add('a@example.com'), 2);
  assert.equal(await attempts.add('b@example.com'), 1);

  await attempts.reset('b@example.com');
  assert.equal(await attempts.add('b@example.com'), 1);

  now = new Date(now.getTime() + WINDOW_SECONDS * 1000);
  assert.equal(await attempts.add('a@example.com'), 1);
});
