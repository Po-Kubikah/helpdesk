import {
  HttpException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { SecurityLog } from '../common/security-log.js';
import type { User } from '../users/user.model.js';
import { UsersService } from '../users/users.service.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import { LoginAttempts, MAX_ATTEMPTS } from './login-attempts.js';
import { checkPassword, hashPassword } from './passwords.js';
import { type IssuedRefresh, SessionsService } from './sessions.service.js';
import { ACCESS_SECONDS, TokensService } from './tokens.service.js';

export interface Session {
  refresh: IssuedRefresh;
  body: { accessToken: string; expiresIn: number; user: User };
}

@Injectable()
export class AuthService {
  constructor(
    private readonly users: UsersService,
    private readonly tokens: TokensService,
    private readonly sessions: SessionsService,
    private readonly attempts: LoginAttempts,
    private readonly security: SecurityLog,
  ) {}

  async register({ name, email, password }: RegisterDto): Promise<User> {
    const passwordHash = await hashPassword(password);
    return this.users.create({ name, email, passwordHash });
  }

  async login({ email, password }: LoginDto): Promise<Session> {
    // Рахуємо до перевірки, інакше паралельні спроби обійшли б обмеження
    if ((await this.attempts.add(email)) > MAX_ATTEMPTS) {
      this.security.record('login-blocked', {});
      throw new HttpException('Забагато спроб. Спробуйте за 15 хвилин', 429);
    }
    const user = await this.users.findByEmail(email);
    if (!(await checkPassword(user?.passwordHash, password)) || !user) {
      this.security.record('login-failed', { userId: user?.id });
      // Не уточнюємо, що саме хибне: це підказка для того, хто підбирає
      throw new UnauthorizedException('Неправильна пошта або пароль');
    }
    await this.attempts.reset(email);
    return this.describe(user, await this.sessions.start(user.id));
  }

  async refresh(token: string | undefined): Promise<Session> {
    const refresh = token ? await this.sessions.rotate(token) : undefined;
    const user = refresh && (await this.users.find(refresh.userId));
    if (!user) throw new UnauthorizedException('Сесія завершилася');
    return this.describe(user, refresh);
  }

  async logout(token: string | undefined): Promise<void> {
    if (token) await this.sessions.end(token);
  }

  verifyAccess(token: string): Promise<User | undefined> {
    return this.verify(token, 'api');
  }

  verifyLive(token: string): Promise<User | undefined> {
    return this.verify(token, 'live');
  }

  private async verify(token: string, audience: 'api' | 'live') {
    const id = await this.tokens.verify(token, audience);
    return id === undefined ? undefined : this.users.find(id);
  }

  private async describe(
    { id, name, email, role }: User,
    refresh: IssuedRefresh,
  ): Promise<Session> {
    const accessToken = await this.tokens.signAccess(id);
    const user = { id, name, email, role }; // без passwordHash
    return { refresh, body: { accessToken, expiresIn: ACCESS_SECONDS, user } };
  }
}
