import 'server-only';
import type { NextResponse } from 'next/server';
import { api, type ApiResult, unwrap } from './api';
import type { components } from './api-types';

export const ACCESS = '__Host-access';
export const REFRESH = '__Host-session';

const WEEK = 7 * 24 * 60 * 60;

// Обидва токени живуть у cookie, яких код сторінки не бачить.
// Lax, а не Strict: інакше перехід із листа чи чату вимагав би входу
const options = {
  httpOnly: true,
  secure: true,
  sameSite: 'lax',
  path: '/',
} as const;

export interface Session {
  accessToken: string;
  expiresIn: number;
  refreshToken: string;
}

type Cookies = Pick<NextResponse['cookies'], 'set'>;

export function saveSession(cookies: Cookies, session: Session): void {
  cookies.set(ACCESS, session.accessToken, {
    ...options,
    maxAge: session.expiresIn - 30, // оновимо трохи раніше, ніж він прострочиться
  });
  cookies.set(REFRESH, session.refreshToken, { ...options, maxAge: WEEK });
}

export function dropSession(cookies: Cookies): void {
  cookies.set(ACCESS, '', { ...options, maxAge: 0 });
  cookies.set(REFRESH, '', { ...options, maxAge: 0 });
}

export function signIn(body: components['schemas']['LoginDto']) {
  return toSession(api.POST('/auth/login', { body }));
}

export function renew(refreshToken: string): Promise<Session> {
  return toSession(api.POST('/auth/refresh', withRefresh(refreshToken)));
}

export async function signOut(refreshToken: string): Promise<void> {
  await unwrap(api.POST('/auth/logout', withRefresh(refreshToken)));
}

// Для API браузером є сервер Next.js, тому cookie пересилає він
const withRefresh = (token: string) => ({
  headers: { Cookie: `__Host-refresh=${token}` },
});

async function toSession(
  call: Promise<ApiResult<components['schemas']['SessionEntity']>>,
): Promise<Session> {
  const { accessToken, expiresIn } = await unwrap(call);
  const cookie = (await call).response.headers
    .getSetCookie()
    .find((line) => line.startsWith('__Host-refresh='));
  const refreshToken = cookie?.split(';')[0].split('=')[1];
  if (!refreshToken) throw new Error('API не повернув refresh-токен');
  return { accessToken, expiresIn, refreshToken };
}
