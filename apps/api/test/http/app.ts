import type { Server } from 'node:http';
import type { INestApplication } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../../src/app.module.js';
import { configureApp } from '../../src/app.setup.js';
import { LoginAttempts } from '../../src/auth/login-attempts.js';
import { TokensService } from '../../src/auth/tokens.service.js';
import { PrismaService } from '../../src/prisma/prisma.service.js';
import type { Ticket } from '../../src/tickets/ticket.model.js';
import type { Role } from '../../src/users/user.model.js';

// Справжній застосунок зі справжньою базою, лише без мережевого порту
export class TestApp {
  private constructor(
    private readonly app: INestApplication<Server>,
    readonly prisma: PrismaService,
  ) {}

  static async start(): Promise<TestApp> {
    const module = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    const app = module.createNestApplication<INestApplication<Server>>({
      logger: false,
    });
    configureApp(app);
    await app.init();
    return new TestApp(app, app.get(PrismaService));
  }

  stop(): Promise<void> {
    return this.app.close();
  }

  // Перед кожним тестом база порожня, тож порядок тестів не важливий
  async clean(): Promise<void> {
    await this.prisma.$executeRaw`
      TRUNCATE users, tags, tickets, comments, ticket_tags, refresh_tokens
      RESTART IDENTITY CASCADE`;
  }

  // Запит без входу
  send(method: 'get' | 'post' | 'patch' | 'delete', path: string) {
    return request(this.app.getHttpServer())[method](`/api/v1${path}`);
  }

  // Створює користувача й повертає функцію для запитів від його імені
  async as(role: Role, name = role as string) {
    const user = await this.prisma.user.create({
      data: { name, email: `${name}@example.com`, role },
    });
    const token = await this.app.get(TokensService).signAccess(user.id);
    const send: TestApp['send'] = (method, path) =>
      this.send(method, path).auth(token, { type: 'bearer' });
    return Object.assign(send, { id: user.id });
  }

  async addTicket(
    authorId: number,
    data: Partial<Pick<Ticket, 'title' | 'status' | 'assigneeId'>> = {},
  ): Promise<number> {
    const ticket = await this.prisma.ticket.create({
      data: {
        title: 'Не працює проєктор',
        priority: 'high',
        authorId,
        ...data,
      },
    });
    return ticket.id;
  }

  forgetAttempts(email: string): Promise<void> {
    return this.app.get(LoginAttempts).reset(email);
  }
}
