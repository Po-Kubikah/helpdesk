import { type INestApplication, RequestMethod } from '@nestjs/common';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { createValidationPipe } from './common/validation.js';

// Налаштування, спільні для справжнього запуску й тестів
export function configureApp(app: INestApplication): void {
  app.use(helmet()); // захисні заголовки відповіді
  app.use(cookieParser());
  // Перевірки стану потрібні інфраструктурі, а не клієнтам API
  app.setGlobalPrefix('api/v1', {
    exclude: [
      { path: 'health', method: RequestMethod.GET },
      { path: 'health/ready', method: RequestMethod.GET },
    ],
  });
  app.useGlobalPipes(createValidationPipe());
  app.enableShutdownHooks();
}
