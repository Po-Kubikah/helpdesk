import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  Param,
  Patch,
  Post,
  Query,
  Res,
} from '@nestjs/common';
import type { Response } from 'express';
import { CurrentUser, Roles } from '../auth/decorators.js';
import type { Page } from '../common/page.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import type { User } from '../users/user.model.js';
import { ChangeStatusDto } from './dto/change-status.dto.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { TicketsQueryDto } from './dto/tickets-query.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import type { Ticket } from './ticket.model.js';
import { TicketsService } from './tickets.service.js';

@Controller('tickets')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Get()
  listTickets(@Query() query: TicketsQueryDto): Promise<Page<Ticket>> {
    return this.tickets.findPage(query);
  }

  @Get(':ticketId')
  getTicket(@Param('ticketId', ParseIdPipe) id: number): Promise<Ticket> {
    return this.tickets.findOne(id);
  }

  @Post()
  async createTicket(
    @Body() dto: CreateTicketDto,
    @CurrentUser() user: User,
    @Res({ passthrough: true }) res: Response,
  ): Promise<Ticket> {
    const ticket = await this.tickets.create(dto, user.id);
    res.location(`/api/v1/tickets/${ticket.id}`);
    return ticket;
  }

  @Patch(':ticketId')
  updateTicket(
    @Param('ticketId', ParseIdPipe) id: number,
    @Body() dto: UpdateTicketDto,
  ): Promise<Ticket> {
    return this.tickets.update(id, dto);
  }

  @Delete(':ticketId')
  @Roles('admin')
  @HttpCode(204)
  deleteTicket(@Param('ticketId', ParseIdPipe) id: number): Promise<void> {
    return this.tickets.delete(id);
  }

  @Post(':ticketId/status')
  @Roles('teacher', 'admin')
  @HttpCode(200) // нічого не створено, тому не 201
  changeTicketStatus(
    @Param('ticketId', ParseIdPipe) id: number,
    @Body() dto: ChangeStatusDto,
  ): Promise<Ticket> {
    return this.tickets.changeStatus(id, dto.status);
  }
}
