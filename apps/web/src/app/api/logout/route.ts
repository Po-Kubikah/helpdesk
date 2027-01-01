import { type NextRequest, NextResponse } from 'next/server';
import { isSameOrigin } from '@/lib/same-origin';
import { dropSession, REFRESH, signOut } from '@/lib/session';

// Звичайна форма, а не fetch: браузер завантажить сторінку наново,
// і дані попереднього користувача зникнуть із пам'яті
export async function POST(request: NextRequest): Promise<NextResponse> {
  if (!isSameOrigin(request)) return new NextResponse(null, { status: 403 });
  const token = request.cookies.get(REFRESH)?.value;
  // Навіть якщо API не відповідає, з цього браузера користувач має вийти
  if (token) await signOut(token).catch(() => undefined);
  const response = new NextResponse(null, {
    status: 303, // далі браузер зробить GET
    headers: { Location: '/login' },
  });
  dropSession(response.cookies);
  return response;
}
