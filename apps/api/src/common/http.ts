import { randomUUID } from 'node:crypto';
import type { Request, Response } from 'express';
import type { User } from '../users/user.model.js';

export interface AppRequest extends Request {
  requestId?: string;
  user?: User; // встановлює AuthGuard
}

const validId = /^[\w-]{8,64}$/;

// Номер запиту: від проксі, якщо він схожий на правильний, інакше новий
export function ensureRequestId(req: AppRequest, res: Response): string {
  if (!req.requestId) {
    const incoming = req.header('x-request-id');
    req.requestId =
      incoming && validId.test(incoming) ? incoming : randomUUID();
    res.setHeader('X-Request-Id', req.requestId);
  }
  return req.requestId;
}
