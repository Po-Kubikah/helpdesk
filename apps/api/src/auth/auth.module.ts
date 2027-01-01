import { Module } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { APP_GUARD } from '@nestjs/core';
import { JwtModule } from '@nestjs/jwt';
import { CLOCK, type Clock, systemClock } from '../common/clock.js';
import { SecurityLog } from '../common/security-log.js';
import type { Env } from '../config/env.js';
import { UsersModule } from '../users/users.module.js';
import { AuthController } from './auth.controller.js';
import { AuthGuard } from './auth.guard.js';
import { AuthService } from './auth.service.js';
import { InMemoryLoginAttempts, LoginAttempts } from './login-attempts.js';
import { PermissionsGuard } from './permissions.guard.js';
import { RedisLoginAttempts } from './redis-login-attempts.js';
import { SessionsService } from './sessions.service.js';
import { TokensService } from './tokens.service.js';

@Module({
  imports: [
    UsersModule,
    JwtModule.registerAsync({
      inject: [ConfigService],
      useFactory: (config: ConfigService<Env, true>) => ({
        secret: config.get('JWT_SECRET', { infer: true }),
        signOptions: { algorithm: 'HS256', issuer: 'helpdesk' },
        // Алгоритм задаємо ми, а не заголовок отриманого токена
        verifyOptions: { algorithms: ['HS256'], issuer: 'helpdesk' },
      }),
    }),
  ],
  controllers: [AuthController],
  providers: [
    AuthService,
    TokensService,
    SessionsService,
    SecurityLog,
    { provide: CLOCK, useValue: systemClock },
    {
      provide: LoginAttempts,
      inject: [ConfigService, CLOCK],
      useFactory: (config: ConfigService<Env, true>, clock: Clock) => {
        const url = config.get('REDIS_URL', { infer: true });
        return url
          ? new RedisLoginAttempts(url)
          : new InMemoryLoginAttempts(clock);
      },
    },
    // Порядок важливий: спершу хто ви, потім чи можна вам
    { provide: APP_GUARD, useClass: AuthGuard },
    { provide: APP_GUARD, useClass: PermissionsGuard },
  ],
  exports: [AuthService],
})
export class AuthModule {}
