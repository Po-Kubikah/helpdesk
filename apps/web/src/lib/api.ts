import createClient from 'openapi-fetch';
import type { components, paths } from './api-types';

type Problem = components['schemas']['ProblemDto'];

// Навчальний токен, не секрет. В уроці 54 його замінить справжній вхід
export const demoToken = 'teacher-token';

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

async function send(request: Request): Promise<Response> {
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

// Адреси, параметри й відповіді перевіряє TypeScript за контрактом API
export const api = createClient<paths>({
  // API_URL бачить лише сервер Next.js, NEXT_PUBLIC_API_URL бачить і браузер
  baseUrl:
    process.env.API_URL ??
    process.env.NEXT_PUBLIC_API_URL ??
    'http://localhost:3000/api/v1',
  headers: { Authorization: `Bearer ${demoToken}` },
  fetch: send,
});

interface ApiResult<T> {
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
