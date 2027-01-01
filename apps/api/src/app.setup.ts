import type { INestApplication } from '@nestjs/common';

// Налаштування, спільні для справжнього запуску й тестів
export function configureApp(app: INestApplication): void {
  app.setGlobalPrefix('api/v1');
  app.enableShutdownHooks();
}
