import { Injectable, type NestMiddleware } from '@nestjs/common';
import type { NextFunction, Response } from 'express';
import { type AppRequest, ensureRequestId } from './http.js';

@Injectable()
export class RequestIdMiddleware implements NestMiddleware {
  use(req: AppRequest, res: Response, next: NextFunction): void {
    ensureRequestId(req, res);
    next(); // без цього запит зависне
  }
}
