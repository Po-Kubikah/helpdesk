import { type NextRequest, NextResponse } from 'next/server';
import { ApiError } from '@/lib/api';
import {
  ACCESS,
  dropSession,
  REFRESH,
  renew,
  saveSession,
  type Session,
} from '@/lib/session';

// Кожен refresh-токен діє один раз, а сторінка надсилає кілька запитів
// водночас. Тому перший запит оновлює сесію, решта чекає на його результат
const renewals = new Map<string, Promise<Session>>();

function renewOnce(token: string): Promise<Session> {
  let renewal = renewals.get(token);
  if (!renewal) {
    renewal = renew(token);
    renewals.set(token, renewal);
    setTimeout(() => renewals.delete(token), 10_000);
  }
  return renewal;
}

// Виконується перед кожною сторінкою й запитом до /api
export async function proxy(request: NextRequest): Promise<NextResponse> {
  const { cookies } = request;
  if (cookies.has(ACCESS)) return NextResponse.next();

  const token = cookies.get(REFRESH)?.value;
  if (!token) return signInFirst(request);
  try {
    const session = await renewOnce(token);
    // Нові токени потрібні і цьому запитові, і браузерові надалі
    cookies.set(ACCESS, session.accessToken);
    cookies.set(REFRESH, session.refreshToken);
    const response = NextResponse.next({ request });
    saveSession(response.cookies, session);
    return response;
  } catch (error) {
    if (!(error instanceof ApiError && error.status === 401)) throw error;
    const response = signInFirst(request);
    dropSession(response.cookies);
    return response;
  }
}

function signInFirst({ nextUrl }: NextRequest): NextResponse {
  const { pathname, search } = nextUrl;
  if (pathname.startsWith('/api/')) {
    return NextResponse.json(
      { title: 'Unauthorized', status: 401, detail: 'Увійдіть знову' },
      { status: 401 },
    );
  }
  const url = new URL('/login', nextUrl);
  url.searchParams.set('next', pathname + search);
  return NextResponse.redirect(url);
}

// Вхід, реєстрація й файли збірки доступні всім
export const config = {
  matcher: ['/((?!login|register|api/logout|_next/|favicon.ico).*)'],
};
