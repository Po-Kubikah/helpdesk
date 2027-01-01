import type { NextRequest } from 'next/server';
import { apiUrl } from '@/lib/api';
import { isSameOrigin } from '@/lib/same-origin';
import { ACCESS } from '@/lib/session';

// Лише ці маршрути. Відповіді входу містять токени, у браузер їм не можна
const allowed = /^(tickets(\/|$)|users\/|stats$|auth\/live-token$)/;

type Context = { params: Promise<{ path: string[] }> };

// Посередник: бере токен із cookie й пересилає запит до API
async function forward(request: NextRequest, { params }: Context) {
  const path = (await params).path.map(encodeURIComponent).join('/');
  const target = new URL(`${apiUrl}/${path}${request.nextUrl.search}`);
  // URL розкриває «..», тому перевіряємо вже готову адресу
  const base = `${new URL(apiUrl).pathname}/`;
  if (
    !target.pathname.startsWith(base) ||
    !allowed.test(target.pathname.slice(base.length))
  ) {
    return new Response(null, { status: 404 });
  }
  if (request.method !== 'GET' && !isSameOrigin(request)) {
    return new Response(null, { status: 403 });
  }

  const headers = new Headers({
    Authorization: `Bearer ${request.cookies.get(ACCESS)?.value ?? ''}`,
  });
  const type = request.headers.get('content-type');
  if (type) headers.set('Content-Type', type);

  let response: Response;
  try {
    response = await fetch(target, {
      method: request.method,
      headers,
      body: request.method === 'GET' ? undefined : await request.arrayBuffer(),
      signal: AbortSignal.any([request.signal, AbortSignal.timeout(10_000)]),
    });
  } catch {
    return Response.json(
      { title: 'Bad Gateway', status: 502, detail: 'Сервер не відповідає' },
      { status: 502 },
    );
  }
  return new Response(response.body, {
    status: response.status,
    headers: {
      'Content-Type':
        response.headers.get('content-type') ?? 'application/octet-stream',
      'Cache-Control': 'private, no-store',
    },
  });
}

export { forward as DELETE, forward as GET, forward as PATCH, forward as POST };
