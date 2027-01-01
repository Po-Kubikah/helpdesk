import type { CookieOptions, Request, Response } from 'express';
import type { IssuedRefresh } from './sessions.service.js';

// __Host- зобов'язує браузер: лише HTTPS (або localhost) і лише цей сервер
const NAME = '__Host-refresh';

const options: CookieOptions = {
  httpOnly: true, // код сторінки не прочитає
  secure: true,
  sameSite: 'strict', // чужий сайт не надішле
  path: '/',
};

export const readRefresh = (req: Request): string | undefined =>
  (req.cookies as Record<string, string | undefined>)[NAME];

export function writeRefresh(res: Response, refresh: IssuedRefresh): void {
  res.cookie(NAME, refresh.token, { ...options, expires: refresh.expiresAt });
}

export function clearRefresh(res: Response): void {
  res.clearCookie(NAME, options);
}
