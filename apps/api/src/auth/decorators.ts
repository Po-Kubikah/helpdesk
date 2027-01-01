import {
  createParamDecorator,
  type ExecutionContext,
  SetMetadata,
} from '@nestjs/common';
import type { AppRequest } from '../common/http.js';
import type { Permission } from './permissions.js';

export const PUBLIC = 'public';
export const REQUIRED_PERMS = 'required-perms';

// Маршрут без входу
export const Public = () => SetMetadata(PUBLIC, true);

// Маршрут лише для тих, хто має всі ці права
export const RequirePerms = (...permissions: Permission[]) =>
  SetMetadata(REQUIRED_PERMS, permissions);

// Користувач, якого встановив AuthGuard
export const CurrentUser = createParamDecorator(
  (_data: unknown, ctx: ExecutionContext) =>
    ctx.switchToHttp().getRequest<AppRequest>().user,
);
