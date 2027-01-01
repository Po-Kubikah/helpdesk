import type { INestApplication } from '@nestjs/common';
import { createValidationPipe } from './common/validation.js';

// Налаштування, спільні для справжнього запуску й тестів
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1');
  app.useGlobalPipes(createValidationPipe());
  app.enableShutdownHooks();
}
