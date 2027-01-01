import assert from 'node:assert/strict';
import { before, test } from 'node:test';
import {
  type ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { JwtService } from '@nestjs/jwt';
import { AuthGuard } from '../src/auth/auth.guard.js';
import type { AuthService } from '../src/auth/auth.service.js';
import { Public, Roles } from '../src/auth/decorators.js';
import { RolesGuard } from '../src/auth/roles.guard.js';
import { TokensService } from '../src/auth/tokens.service.js';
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
const tokens = new TokensService(new JwtService({ secret: 'x'.repeat(32) }));
const auth = new AuthGuard(
  {
    verifyAccess: async (token: string) =>
      usersStub.find((await tokens.verify(token, 'api')) ?? 0),
  } as AuthService,
  reflector,
);

let teacher: string;
before(async () => {
  teacher = await tokens.signAccess(2);
});

test('RolesGuard: admin проходить, student отримує 403', () => {
  const as = (role: string) => context('adminOnly', { user: { role } });
  assert.equal(roles.canActivate(as('admin')), true);
  assert.throws(() => roles.canActivate(as('student')), ForbiddenException);
});

test('AuthGuard: без токена або з чужим 401', async () => {
  for (const authorization of [
    undefined,
    'Bearer nope',
    `Basic ${teacher}`,
    `Bearer ${await tokens.signLive(2)}`, // видано для іншої мети
    `Bearer ${teacher.slice(0, -2)}`, // зіпсований підпис
  ]) {
    const ctx = context('closed', { headers: { authorization } });
    await assert.rejects(auth.canActivate(ctx), UnauthorizedException);
  }
  assert.equal(await auth.canActivate(context('open', { headers: {} })), true);
});

test('AuthGuard записує користувача в запит', async () => {
  const req = { headers: { authorization: `Bearer ${teacher}` } };
  await auth.canActivate(context('closed', req));
  assert.equal((req as unknown as AppRequest).user?.role, 'teacher');
});
