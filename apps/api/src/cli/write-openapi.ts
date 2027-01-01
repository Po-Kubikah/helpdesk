// Зберігає опис API у файл. Ні сервер, ні база для цього не потрібні
import { writeFile } from 'node:fs/promises';
import { NestFactory } from '@nestjs/core';
import { configureApp } from '../app.setup.js';
import { createOpenApi } from '../swagger.js';

// База й секрет тут не потрібні, але без них застосунок не запуститься
process.env.DATABASE_URL ??= 'postgresql://localhost/unused';
process.env.JWT_SECRET ??= 'x'.repeat(32);
const { AppModule } = await import('../app.module.js');

const file = new URL('../../../../openapi/generated.json', import.meta.url);

const app = await NestFactory.create(AppModule, { logger: ['error'] });
configureApp(app);
await app.init();
await writeFile(file, `${JSON.stringify(createOpenApi(app), null, 2)}\n`);
await app.close();
