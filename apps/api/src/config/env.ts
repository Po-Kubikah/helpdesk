import { plainToInstance, Type } from 'class-transformer';
import {
  IsInt,
  IsUrl,
  Max,
  Min,
  MinLength,
  validateSync,
} from 'class-validator';
import { IfPresent } from '../common/validation.js';

// Усі налаштування застосунку. Без обов'язкових сервер не запуститься
export class Env {
  @IsUrl(
    { protocols: ['postgresql', 'postgres'], require_tld: false },
    { message: 'DATABASE_URL має бути адресою postgresql://…' },
  )
  DATABASE_URL!: string;

  @MinLength(32, {
    message:
      'JWT_SECRET має містити щонайменше 32 знаки. Створити: npm run secret',
  })
  JWT_SECRET!: string;

  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(65535)
  PORT: number = 3000;

  // Необов'язково. Без Redis спроби входу рахуємо в пам'яті
  @IfPresent()
  @IsUrl({ protocols: ['redis', 'rediss'], require_tld: false })
  REDIS_URL?: string;

  // Сайт, якому браузер дозволить читати відповіді сервера
  @IsUrl({ protocols: ['http', 'https'], require_tld: false })
  WEB_ORIGIN: string = 'http://localhost:3001';
}

export function validateEnv(source: Record<string, unknown>): Env {
  const env = plainToInstance(Env, source);
  const errors = validateSync(env);
  if (errors.length > 0) {
    const messages = errors.flatMap((error) =>
      Object.values(error.constraints ?? {}),
    );
    // Значень не показуємо: там можуть бути паролі
    throw new Error(
      `Перевірте змінні середовища (.env):\n- ${messages.join('\n- ')}`,
    );
  }
  return env;
}
