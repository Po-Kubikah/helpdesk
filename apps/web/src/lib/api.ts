import createClient from 'openapi-fetch';
import type { components, paths } from './api-types';

type Problem = components['schemas']['ProblemDto'];

const TIMEOUT = 10_000;

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number, // 0: відповіді не було
    readonly fields: { field: string; message: string }[] = [],
  ) {
    super(message);
    this.name = 'ApiError';
  }
}

const isServer = typeof window === 'undefined';

// На сервері Next.js токен беремо з cookie поточного запиту.
// У браузері cookie прочитати не можна, там токен додає посередник
async function addToken(request: Request): Promise<void> {
  const { cookies } = await import('next/headers');
  const token = (await cookies()).get('__Host-access')?.value;
  if (token) request.headers.set('Authorization', `Bearer ${token}`);
}

async function send(request: Request): Promise<Response> {
  if (isServer) await addToken(request);
  const signal = AbortSignal.any([
    request.signal, // скасування з компонента
    AbortSignal.timeout(TIMEOUT),
  ]);
  try {
    return await fetch(request, { signal });
  } catch (error) {
    if (request.signal.aborted) throw error; // скасували самі, це не помилка
    throw new ApiError('Сервер не відповідає', 0);
  }
}

// Адресу API знає лише сервер Next.js
export const apiUrl = process.env.API_URL ?? 'http://localhost:3000/api/v1';

// Адреси, параметри й відповіді перевіряє TypeScript за контрактом API.
// Браузер звертається до свого сайту, а той додає токен і пересилає запит
export const api = createClient<paths>({
  baseUrl: isServer ? apiUrl : '/api/backend',
  fetch: send,
});

export interface ApiResult<T> {
  data?: T;
  error?: unknown;
  response: Response;
}

// fetch не вважає 404 чи 500 помилкою, тому перевіряємо самі
export async function unwrap<T>(call: Promise<ApiResult<T>>): Promise<T> {
  const { data, error, response } = await call;
  if (response.ok) return data as T;
  const problem = error as Partial<Problem> | undefined;
  throw new ApiError(
    problem?.detail ?? problem?.title ?? 'Помилка сервера',
    response.status,
    problem?.errors,
  );
}
