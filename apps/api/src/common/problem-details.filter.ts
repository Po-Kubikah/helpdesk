import { STATUS_CODES } from 'node:http';
import {
  type ArgumentsHost,
  Catch,
  type ExceptionFilter,
  HttpException,
  Logger,
} from '@nestjs/common';
import type { Response } from 'express';
import { fromPrisma } from '../prisma/prisma-errors.js';
import { type AppRequest, ensureRequestId } from './http.js';

interface Described {
  status: number;
  detail: string;
  extra: Record<string, unknown>; // errors, allowed
}

const unexpected: Described = {
  status: 500,
  detail: 'Сталася помилка. Повідомте адміністраторові номер запиту.',
  extra: {},
};

function describe(exception: unknown): Described {
  if (exception instanceof HttpException) {
    const body = exception.getResponse();
    const status = exception.getStatus();
    // Подробиці збою сервера, наприклад адресу бази, клієнт не бачить
    if (typeof body === 'string' || status >= 500) {
      return { status, detail: exception.message, extra: {} };
    }
    const extra = { ...body } as Record<string, unknown>;
    delete extra.message; // уже в detail
    delete extra.error; // уже в title
    delete extra.statusCode; // уже в status
    return { status, detail: exception.message, extra };
  }
  // Помилки Express, наприклад 413, мають числове поле status
  if (exception instanceof Error && 'status' in exception) {
    const status = Number(exception.status);
    if (status >= 400 && status < 500) {
      return { status, detail: exception.message, extra: {} };
    }
  }
  return unexpected;
}

// Усі помилки мають один формат: RFC 9457
@Catch()
export class ProblemDetailsFilter implements ExceptionFilter {
  private readonly logger = new Logger('HTTP');

  catch(exception: unknown, host: ArgumentsHost): void {
    const req = host.switchToHttp().getRequest<AppRequest>();
    const res = host.switchToHttp().getResponse<Response>();
    const requestId = ensureRequestId(req, res);
    const { status, detail, extra } = describe(fromPrisma(exception));

    // Клієнтові мінімум подробиць, журналові всі
    const line = `${req.method} ${req.originalUrl} → ${status} [${requestId}]`;
    if (status >= 500) {
      this.logger.error(
        line,
        exception instanceof Error ? exception.stack : String(exception),
      );
    } else {
      this.logger.warn(`${line} ${detail}`);
    }

    if (status === 401) res.setHeader('WWW-Authenticate', 'Bearer');
    res
      .status(status)
      .type('application/problem+json')
      .send(
        JSON.stringify({
          ...extra, // спершу, щоб не перекрити основних полів
          type: 'about:blank',
          title: STATUS_CODES[status],
          status,
          detail,
          instance: req.originalUrl,
          requestId,
        }),
      );
  }
}
