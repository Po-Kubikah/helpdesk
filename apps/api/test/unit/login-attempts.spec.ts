import { expect, test } from 'vitest';
import {
  InMemoryLoginAttempts,
  WINDOW_SECONDS,
} from '../../src/auth/login-attempts.js';

test('спроби рахуються окремо для кожної пошти й зникають із вікном', async () => {
  let now = new Date('2027-01-01T10:00:00Z');
  const attempts = new InMemoryLoginAttempts({ now: () => now });
  expect(await attempts.add('a@example.com')).toBe(1);
  expect(await attempts.add('a@example.com')).toBe(2);
  expect(await attempts.add('b@example.com')).toBe(1);

  await attempts.reset('b@example.com');
  expect(await attempts.add('b@example.com')).toBe(1);

  now = new Date(now.getTime() + WINDOW_SECONDS * 1000);
  expect(await attempts.add('a@example.com')).toBe(1);
});
