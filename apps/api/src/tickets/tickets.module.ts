import { Module } from '@nestjs/common';
import { CLOCK, systemClock } from '../common/clock.js';
import { SecurityLog } from '../common/security-log.js';
import { UsersModule } from '../users/users.module.js';
import { PrismaTicketsRepository } from './prisma-tickets.repository.js';
import { TicketEvents } from './ticket-events.js';
import { TicketsController } from './tickets.controller.js';
import { TicketsRepository } from './tickets.repository.js';
import { TicketsService } from './tickets.service.js';

@Module({
  imports: [UsersModule],
  controllers: [TicketsController],
  providers: [
    TicketsService,
    TicketEvents,
    SecurityLog,
    // Сервіс просить TicketsRepository, а реалізацію обираємо лише тут
    { provide: TicketsRepository, useClass: PrismaTicketsRepository },
    { provide: CLOCK, useValue: systemClock },
  ],
  exports: [TicketsService, TicketEvents, CLOCK],
})
export class TicketsModule {}
