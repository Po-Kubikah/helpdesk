import { ConfigService } from '@nestjs/config';
import { NestFactory } from '@nestjs/core';
import cookieParser from 'cookie-parser';
import helmet from 'helmet';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import type { Env } from './config/env.js';
import { LiveAdapter } from './live/live.adapter.js';
import { setupDocs } from './swagger.js';

const app = await NestFactory.create(AppModule);
configureApp(app);
setupDocs(app);
const config = app.get<ConfigService<Env, true>>(ConfigService);
// CORS: сайт на порту 3001 для браузера є іншим джерелом
const origin = config.get('WEB_ORIGIN', { infer: true });
app.use(helmet()); // захисні заголовки відповіді
app.use(cookieParser());
app.enableCors({ origin });
app.useWebSocketAdapter(new LiveAdapter(app, origin));
await app.listen(config.get('PORT', { infer: true }));
