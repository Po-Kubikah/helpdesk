import {
  type CanActivate,
  type ExecutionContext,
  ForbiddenException,
  Injectable,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AppRequest } from '../common/http.js';
import type { Role } from '../users/user.model.js';
import { ROLES } from './decorators.js';

// Відповідає на питання «чи можна вам?». Не можна: 403
@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private readonly reflector: Reflector) {}

  canActivate(ctx: ExecutionContext): boolean {
    const roles = this.reflector.getAllAndOverride<Role[] | undefined>(ROLES, [
      ctx.getHandler(),
      ctx.getClass(),
    ]);
    if (!roles) return true;
    const { user } = ctx.switchToHttp().getRequest<AppRequest>();
    if (!user || !roles.includes(user.role)) {
      throw new ForbiddenException(`Потрібна роль: ${roles.join(' або ')}`);
    }
    return true;
  }
}
