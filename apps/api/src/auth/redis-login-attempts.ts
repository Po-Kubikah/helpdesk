import { createHash } from 'node:crypto';
import {
  Logger,
  type OnModuleDestroy,
  type OnModuleInit,
} from '@nestjs/common';
import { createClient } from 'redis';
import { LoginAttempts, WINDOW_SECONDS } from './login-attempts.js';

// Спільний лічильник для кількох екземплярів сервера. Не зникає
// й після їх перезапуску
export class RedisLoginAttempts
  extends LoginAttempts
  implements OnModuleInit, OnModuleDestroy
{
  private readonly logger = new Logger('Redis');
  private readonly redis;

  constructor(url: string) {
    super();
    // Без черги запит під час збою одразу дає помилку, а не зависає
    this.redis = createClient({ url, disableOfflineQueue: true });
    this.redis.on('error', (error: Error) => this.logger.error(error.message));
  }

  async onModuleInit(): Promise<void> {
    await this.redis.connect();
  }

  onModuleDestroy(): void {
    this.redis.destroy();
  }

  async add(email: string): Promise<number> {
    const key = this.key(email);
    // NX: строк задає перша спроба, наступні вікна не подовжують
    const [count] = await this.redis
      .multi()
      .incr(key)
      .expire(key, WINDOW_SECONDS, 'NX')
      .exec();
    return Number(count);
  }

  async reset(email: string): Promise<void> {
    await this.redis.del(this.key(email));
  }

  // Пошта в журнали чи знімки Redis не потрапить
  private key(email: string): string {
    const hash = createHash('sha256').update(email).digest('hex');
    return `login-attempts:${hash}`;
  }
}
