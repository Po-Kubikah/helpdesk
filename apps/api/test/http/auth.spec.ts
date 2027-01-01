import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { MAX_ATTEMPTS } from '../../src/auth/login-attempts.js';
import { TestApp } from './app.js';

const email = 'olena@example.com';
const password = 'пароль-для-тесту';

let app: TestApp;
beforeAll(async () => {
  app = await TestApp.start();
});
beforeEach(async () => {
  await app.clean();
  await app.forgetAttempts(email);
});
afterAll(() => app.stop());

const register = (extra = {}) =>
  app.send('post', '/auth/register').send({
    name: 'Олена',
    email,
    password,
    ...extra,
  });
const login = (body = {}) =>
  app.send('post', '/auth/login').send({ email, password, ...body });
const refresh = (cookie: string) =>
  app.send('post', '/auth/refresh').set('Cookie', cookie);

// «__Host-refresh=…» із заголовка Set-Cookie
function refreshCookie(res: { headers: object }): string {
  const headers = res.headers as { 'set-cookie': string[] };
  return headers['set-cookie'][0].split(';')[0];
}

test('новий користувач завжди студент, а поле role дає 422', async () => {
  expect((await register({ role: 'admin' })).status).toBe(422);
  const res = await register();
  expect(res.status).toBe(201);
  expect(res.body).toEqual({
    id: expect.any(Number) as number,
    name: 'Олена',
    email,
    role: 'student',
  });
});

test('пошта без урахування регістру, друга реєстрація дає 409', async () => {
  await register();
  expect((await register({ email: 'OLENA@Example.com' })).status).toBe(409);
});

test('пароль у базі лише як хеш Argon2id', async () => {
  await register();
  const user = await app.prisma.user.findUnique({ where: { email } });
  expect(user?.passwordHash).toMatch(/^\$argon2id\$/);
});

test('вхід дає токен, а refresh ховає в захищену cookie', async () => {
  await register();
  const res = await login();
  expect(res.status).toBe(200);
  expect(JSON.stringify(res.body)).not.toContain('passwordHash');
  const [cookie] = (res.headers as unknown as { 'set-cookie': string[] })[
    'set-cookie'
  ];
  expect(cookie).toMatch(/^__Host-refresh=/);
  for (const flag of ['HttpOnly', 'Secure', 'SameSite=Strict', 'Path=/']) {
    expect(cookie).toContain(flag);
  }
});

test('невідома пошта й хибний пароль дають однакову відповідь', async () => {
  await register();
  const wrong = await login({ password: 'не той' });
  const unknown = await login({ email: 'nobody@example.com' });
  expect([wrong.status, unknown.status]).toEqual([401, 401]);
  const detail = (res: { body: unknown }) =>
    (res.body as { detail: string }).detail;
  expect(detail(wrong)).toBe(detail(unknown));
});

test('повторний refresh-токен завершує всю сесію', async () => {
  await register();
  const first = refreshCookie(await login());
  const second = refreshCookie(await refresh(first));
  expect((await refresh(first)).status).toBe(401); // старий показали знову
  expect((await refresh(second)).status).toBe(401); // новий теж не діє
});

test('після виходу сесію не продовжити', async () => {
  await register();
  const cookie = refreshCookie(await login());
  await app.send('post', '/auth/logout').set('Cookie', cookie).expect(204);
  expect((await refresh(cookie)).status).toBe(401);
});

test('після п’яти хибних паролів навіть правильний дає 429', async () => {
  await register();
  for (let i = 0; i < MAX_ATTEMPTS; i++) {
    expect((await login({ password: 'не той' })).status).toBe(401);
  }
  expect((await login()).status).toBe(429);
});

test('токен живих оновлень до API не підходить', async () => {
  const student = await app.as('student');
  const res = await student('post', '/auth/live-token');
  const { token } = res.body as { token: string };
  const me = await app.send('get', '/users/me').auth(token, { type: 'bearer' });
  expect(me.status).toBe(401);
});
