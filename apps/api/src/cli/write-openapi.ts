// Зберігає опис API у файл. Сервер для цього запускати не треба
import { writeFile } from 'node:fs/promises';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module.js';
import { configureApp } from '../app.setup.js';
import { createOpenApi } from '../swagger.js';

const file = new URL('../../../../openapi/generated.json', import.meta.url);

const app = await NestFactory.create(AppModule, { logger: ['error'] });
configureApp(app);
await app.init();
await writeFile(file, `${JSON.stringify(createOpenApi(app), null, 2)}\n`);
await app.close();
