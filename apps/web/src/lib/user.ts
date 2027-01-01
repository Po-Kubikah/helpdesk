import 'server-only';
import { notFound, redirect } from 'next/navigation';
import { cache } from 'react';
import { api, ApiError, unwrap } from './api';
import type { Permission, User } from './access';

// cache: меню, сторінка й дія одного запиту питають API один раз.
// proxy.ts бачить лише наявність cookie, тому справжня перевірка тут
export const requireUser = cache(async (): Promise<User> => {
  try {
    return await unwrap(api.GET('/users/me'));
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) redirect('/login');
    throw error;
  }
});

// Сторінки, на яку немає права, для користувача не існує
export async function requirePermission(permission: Permission): Promise<User> {
  const user = await requireUser();
  if (!user.permissions.includes(permission)) notFound();
  return user;
}
