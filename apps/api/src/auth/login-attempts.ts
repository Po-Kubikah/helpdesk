import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, type Clock } from '../common/clock.js';

export const MAX_ATTEMPTS = 5;
export const WINDOW_SECONDS = 15 * 60;

// Рахує спроби входу. Після п'яти невдалих пошта чекає до кінця вікна
export abstract class LoginAttempts {
  // Додає спробу й повертає, котра вона у вікні
  abstract add(email: string): Promise<number>;
  abstract reset(email: string): Promise<void>;
}

// Пам'ять одного процесу. Другий екземпляр сервера рахував би окремо
@Injectable()
export class InMemoryLoginAttempts extends LoginAttempts {
  private readonly windows = new Map<
    string,
    { count: number; until: number }
  >();

  constructor(@Inject(CLOCK) private readonly clock: Clock) {
    super();
  }

  add(email: string): Promise<number> {
    const now = this.clock.now().getTime();
    for (const [key, { until }] of this.windows) {
      if (until <= now) this.windows.delete(key);
    }
    const window = this.windows.get(email) ?? {
      count: 0,
      until: now + WINDOW_SECONDS * 1000,
    };
    window.count += 1;
    this.windows.set(email, window);
    return Promise.resolve(window.count);
  }

  reset(email: string): Promise<void> {
    this.windows.delete(email);
    return Promise.resolve();
  }
}
