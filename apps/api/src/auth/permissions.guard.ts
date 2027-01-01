import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AppRequest } from '../common/http.js';
import { SecurityLog } from '../common/security-log.js';
import { REQUIRED_PERMS } from './decorators.js';
import { can, type Permission } from './permissions.js';

// Відповідає на питання «чи можна вам?». Не можна: 403
@Injectable()
export class PermissionsGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly security: SecurityLog,
  ) {}

  canActivate(ctx: ExecutionContext): boolean {
    const required = this.reflector.getAllAndOverride<Permission[] | undefined>(
      REQUIRED_PERMS,
      [ctx.getHandler(), ctx.getClass()],
    );
    if (!required) return true;
    const { user, method, path } = ctx.switchToHttp().getRequest<AppRequest>();
    if (!user || !required.every((permission) => can(user, permission))) {
      this.security.record('forbidden', { userId: user?.id, method, path });
      throw new ForbiddenException('Бракує прав для цієї дії');
    }
    return true;
  }
}
