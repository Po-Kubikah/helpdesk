import type { INestApplication } from '@nestjs/common';
import {
  DocumentBuilder,
  type OpenAPIObject,
  SwaggerModule,
} from '@nestjs/swagger';

export function createOpenApi(app: INestApplication): OpenAPIObject {
  const config = new DocumentBuilder()
    .setOpenAPIVersion('3.1.0')
    .setTitle('helpdesk API')
    .setDescription('Служба технічної підтримки. Файл створено з коду.')
    .setVersion('1.0.0')
    .addServer('http://localhost:3000/api/v1')
    .addBearerAuth()
    .addSecurityRequirements('bearer')
    .addTag('auth', 'Реєстрація, вхід і вихід')
    .addTag('tickets', 'Заявки та їхні стани')
    .addTag('comments', 'Коментарі до заявок')
    .addTag('users', 'Користувачі')
    .addTag('stats', 'Підсумки для адміністратора')
    .build();
  config.info.contact = {
    name: 'По кубиках',
    url: 'https://github.com/Po-Kubikah/helpdesk',
  };
  return SwaggerModule.createDocument(app, config, {
    ignoreGlobalPrefix: true, // /api/v1 уже є в адресі сервера
    operationIdFactory: (_controller, method) => method,
  });
}

// Сторінка http://localhost:3000/docs
export function setupDocs(app: INestApplication): void {
  SwaggerModule.setup('docs', app, () => createOpenApi(app), {
    swaggerOptions: { persistAuthorization: true },
  });
}
