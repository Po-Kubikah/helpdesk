import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import type { Env } from './config/env.js';
import { setupDocs } from './swagger.js';

const app = await NestFactory.create(AppModule);
configureApp(app);
setupDocs(app);
const config = app.get<ConfigService<Env, true>>(ConfigService);
// CORS: сайт на порту 3001 для браузера є іншим джерелом
app.enableCors({ origin: config.get('WEB_ORIGIN', { infer: true }) });
await app.listen(config.get('PORT', { infer: true }));
