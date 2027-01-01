import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CLOCK, type Clock } from '../common/clock.js';
import { type CreateTicketInput, newTicket } from './ticket.inputs.js';
import type { Ticket } from './ticket.model.js';
import { TicketsRepository } from './tickets.repository.js';

@Injectable()
export class TicketsService {
  constructor(
    private readonly tickets: TicketsRepository,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  findAll(): Promise<Ticket[]> {
    return this.tickets.findAll();
  }

  async findOne(id: number): Promise<Ticket> {
    const ticket = await this.tickets.findById(id);
    if (!ticket) throw new NotFoundException(`Заявку ${id} не знайдено`);
    return ticket;
  }

  create(input: CreateTicketInput, authorId: number): Promise<Ticket> {
    return this.tickets.create(newTicket(input, authorId, this.clock.now()));
  }
}
