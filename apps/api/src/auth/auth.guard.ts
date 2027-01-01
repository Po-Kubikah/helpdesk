import {
  type CanActivate,
  type ExecutionContext,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AppRequest } from '../common/http.js';
import { AuthService } from './auth.service.js';
import { PUBLIC } from './decorators.js';

// Відповідає на питання «хто ви?». Не знаємо: 401
@Injectable()
export class AuthGuard implements CanActivate {
  constructor(
    private readonly auth: AuthService,
    private readonly reflector: Reflector,
  ) {}

  async canActivate(ctx: ExecutionContext): Promise<boolean> {
    // Guard глобальний, тож діє й на WebSocket. Там токен перевіряє шлюз
    if (ctx.getType() !== 'http') return true;

    const isPublic = this.reflector.getAllAndOverride<boolean | undefined>(
      PUBLIC,
      [ctx.getHandler(), ctx.getClass()],
    );
    if (isPublic) return true;

    const req = ctx.switchToHttp().getRequest<AppRequest>();
    const [scheme, token] = req.headers.authorization?.split(' ') ?? [];
    const user =
      scheme === 'Bearer' && token
        ? await this.auth.verifyAccess(token)
        : undefined;
    if (!user) throw new UnauthorizedException('Потрібен дійсний токен');
    req.user = user;
    return true;
  }
}
