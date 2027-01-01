import {
  createParamDecorator,
  type ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import type { AppRequest } from '../common/http.js';
import type { Role } from '../users/user.model.js';

export const PUBLIC = 'public';
export const ROLES = 'roles';

// Маршрут без входу
export const Public = () => SetMetadata(PUBLIC, true);

// Маршрут лише для цих ролей
export const Roles = (...roles: Role[]) => SetMetadata(ROLES, roles);

// Користувач, якого встановив AuthGuard
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) =>
    ctx.switchToHttp().getRequest<AppRequest>().user,
);
