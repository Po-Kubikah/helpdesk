import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
} from '@nestjs/common';
import { DEMO_USER_ID } from '../users/users.service.js';
import type { CreateTicketInput } from './ticket.inputs.js';
import type { Ticket } from './ticket.model.js';
import { TicketsService } from './tickets.service.js';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Get()
  listTickets(): Promise<Ticket[]> {
    return this.tickets.findAll();
  }

  // Параметр шляху завжди рядок. ParseIntPipe робить із нього число або дає 400
  @Get(':ticketId')
  getTicket(@Param('ticketId', ParseIntPipe) id: number): Promise<Ticket> {
    return this.tickets.findOne(id);
  }

  @Post()
  createTicket(@Body() input: CreateTicketInput): Promise<Ticket> {
    return this.tickets.create(input, DEMO_USER_ID);
  }
}
