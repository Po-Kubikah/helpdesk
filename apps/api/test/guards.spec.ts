import assert from 'node:assert/strict';
import { test } from 'node:test';
import {
  type ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthGuard } from '../src/auth/auth.guard.js';
import { AuthService } from '../src/auth/auth.service.js';
import { Public, Roles } from '../src/auth/decorators.js';
import { RolesGuard } from '../src/auth/roles.guard.js';
import type { AppRequest } from '../src/common/http.js';
import { usersStub } from './users.stub.js';

class Routes {
  @Roles('admin')
  adminOnly() {}

  @Public()
  open() {}

  closed() {}
}

// Підміняємо лише те, що читає guard
function context(route: keyof Routes, req: object): ExecutionContext {
  return {
    getHandler: () =>
      Object.getOwnPropertyDescriptor(Routes.prototype, route)?.value as object,
    getType: () => 'http',
    getClass: () => Routes,
    switchToHttp: () => ({ getRequest: () => req }),
  } as unknown as ExecutionContext;
}

const reflector = new Reflector();
const roles = new RolesGuard(reflector);
const auth = new AuthGuard(new AuthService(usersStub), reflector);

test('RolesGuard: admin проходить, student отримує 403', () => {
  const as = (role: string) => context('adminOnly', { user: { role } });
  assert.equal(roles.canActivate(as('admin')), true);
  assert.throws(() => roles.canActivate(as('student')), ForbiddenException);
});

test('AuthGuard: без токена або з чужим 401', async () => {
  for (const authorization of [
    undefined,
    'Bearer nope',
    'Basic student-token',
  ]) {
    const ctx = context('closed', { headers: { authorization } });
    await assert.rejects(auth.canActivate(ctx), UnauthorizedException);
  }
  assert.equal(await auth.canActivate(context('open', { headers: {} })), true);
});

test('AuthGuard записує користувача в запит', async () => {
  const req = { headers: { authorization: 'Bearer teacher-token' } };
  await auth.canActivate(context('closed', req));
  assert.equal((req as unknown as AppRequest).user?.role, 'teacher');
});
