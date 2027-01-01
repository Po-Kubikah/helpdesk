import { Module } from '@nestjs/common';
import { CLOCK, systemClock } from '../common/clock.js';
import { InMemoryTicketsRepository } from './in-memory-tickets.repository.js';
import { TicketsController } from './tickets.controller.js';
import { TicketsRepository } from './tickets.repository.js';
import { TicketsService } from './tickets.service.js';

@Module({
  controllers: [TicketsController],
  providers: [
    TicketsService,
    // Сервіс просить TicketsRepository, а реалізацію обираємо лише тут
    { provide: TicketsRepository, useClass: InMemoryTicketsRepository },
    { provide: CLOCK, useValue: systemClock },
  ],
})
export class TicketsModule {}
