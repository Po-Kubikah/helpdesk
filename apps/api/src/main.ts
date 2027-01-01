import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module.js';
import { configureApp } from './app.setup.js';
import { setupDocs } from './swagger.js';

const app = await NestFactory.create(AppModule);
configureApp(app);
setupDocs(app);
await app.listen(process.env.PORT ?? 3000);
