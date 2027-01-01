import {
  type CallHandler,
  type ExecutionContext,
  Injectable,
  Logger,
  type NestInterceptor,
} from '@nestjs/common';
import type { Response } from 'express';
import { type Observable, tap } from 'rxjs';
import type { AppRequest } from './http.js';

// Записує успішні запити. Про помилки пише ProblemDetailsFilter
@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(ctx: ExecutionContext, next: CallHandler): Observable<unknown> {
    if (ctx.getType() !== 'http') return next.handle();
    const started = performance.now();
    const req = ctx.switchToHttp().getRequest<AppRequest>();
    const res = ctx.switchToHttp().getResponse<Response>();
    return next.handle().pipe(
      tap(() => {
        const ms = (performance.now() - started).toFixed(1);
        res.setHeader('Server-Timing', `app;dur=${ms}`);
        this.logger.log(
          `${req.method} ${req.originalUrl} → ${res.statusCode} ${ms} мс [${req.requestId}]`,
        );
      }),
    );
  }
}
