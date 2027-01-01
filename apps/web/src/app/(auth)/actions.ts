'use server';

import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { z } from 'zod';
import { api, ApiError, unwrap } from '@/lib/api';
import { loginSchema, registerSchema } from '@/lib/schemas/auth';
import { saveSession, signIn } from '@/lib/session';

export interface AuthState {
  message?: string;
  name: string;
  email: string; // пароль назад не повертаємо
}

export async function login(
  _previous: AuthState,
  form: FormData,
): Promise<AuthState> {
  const failure = await attempt(loginSchema, form, signIn);
  return failure ?? redirect(safePath(form.get('next')));
}

export async function register(
  _previous: AuthState,
  form: FormData,
): Promise<AuthState> {
  const failure = await attempt(registerSchema, form, async (body) => {
    await unwrap(api.POST('/auth/register', { body }));
    return signIn({ email: body.email, password: body.password });
  });
  return failure ?? redirect('/tickets');
}

// Спільне для обох форм: перевірити поля, звернутися до API, зберегти сесію.
// Повертає стан форми, якщо щось не вийшло
async function attempt<T>(
  schema: z.ZodType<T>,
  form: FormData,
  enter: (body: T) => ReturnType<typeof signIn>,
): Promise<AuthState | undefined> {
  const entered = Object.fromEntries(form) as Record<string, string>;
  const back = (message: string): AuthState => ({
    message,
    name: entered.name ?? '',
    email: entered.email ?? '',
  });

  const result = schema.safeParse(entered);
  if (!result.success) return back(result.error.issues[0].message);
  try {
    saveSession(await cookies(), await enter(result.data));
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    return back(
      error.status === 409
        ? 'Цю пошту вже зареєстровано'
        : (error.fields[0]?.message ?? error.message),
    );
  }
}

// Після входу повертаємо лише на свій сайт. Інакше посилання
// /login?next=https://… відправило б користувача на чужий
function safePath(next: FormDataEntryValue | null): string {
  const base = 'http://localhost';
  if (typeof next !== 'string' || !URL.canParse(next, base)) return '/tickets';
  const url = new URL(next, base);
  return url.origin === base ? url.pathname + url.search : '/tickets';
}
