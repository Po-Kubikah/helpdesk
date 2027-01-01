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
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import type { Response } from 'express';
import { CurrentUser, RequirePerms } from '../auth/decorators.js';
import { ApiProblemResponses } from '../common/api-problem.js';
import type { Page } from '../common/page.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import type { User } from '../users/user.model.js';
import { ChangeStatusDto } from './dto/change-status.dto.js';
import { CreateTicketDto } from './dto/create-ticket.dto.js';
import { TicketEntity, TicketPageEntity } from './dto/ticket.entity.js';
import { TicketsQueryDto } from './dto/tickets-query.dto.js';
import { UpdateTicketDto } from './dto/update-ticket.dto.js';
import type { Ticket } from './ticket.model.js';
import { TicketsService } from './tickets.service.js';

@ApiTags('tickets')
@Controller('tickets')
export class TicketsController {
  constructor(private readonly tickets: TicketsService) {}

  @Get()
  @ApiOperation({
    summary: 'Сторінка заявок',
    description: 'Студент бачить лише свої заявки. Фільтри можна поєднувати.',
  })
  @ApiOkResponse({ description: 'Сторінка заявок', type: TicketPageEntity })
  @ApiProblemResponses(401, 422)
  listTickets(
    @Query() query: TicketsQueryDto,
    @CurrentUser() user: User,
  ): Promise<Page<Ticket>> {
    return this.tickets.findPage(query, user);
  }

  @Get(':ticketId')
  @ApiOperation({
    summary: 'Одна заявка',
    description: 'Чужа заявка для студента не існує: 404.',
  })
  @ApiOkResponse({ description: 'Заявка', type: TicketEntity })
  @ApiProblemResponses(400, 401, 404)
  getTicket(
    @Param('ticketId', ParseIdPipe) id: number,
    @CurrentUser() user: User,
  ): Promise<Ticket> {
    return this.tickets.findOne(id, user);
  }

  @Post()
  @ApiOperation({
    summary: 'Створити заявку',
    description: 'Автора визначає сервер за токеном.',
  })
  @ApiCreatedResponse({
    description: 'Заявку створено',
    type: TicketEntity,
    headers: {
      Location: { description: 'Адреса заявки', schema: { type: 'string' } },
    },
  })
  @ApiProblemResponses(400, 401, 422)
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
  @ApiOperation({
    summary: 'Змінити поля заявки',
    description: 'Змінює лише передані поля. Автор може, доки заявка відкрита.',
  })
  @ApiOkResponse({ description: 'Оновлена заявка', type: TicketEntity })
  @ApiProblemResponses(400, 401, 403, 404, 422)
  updateTicket(
    @Param('ticketId', ParseIdPipe) id: number,
    @Body() dto: UpdateTicketDto,
    @CurrentUser() user: User,
  ): Promise<Ticket> {
    return this.tickets.update(id, dto, user);
  }

  @Delete(':ticketId')
  @RequirePerms('ticket:delete')
  @HttpCode(204)
  @ApiOperation({
    summary: 'Видалити заявку',
    description: 'Дозволено лише адміністраторові.',
  })
  @ApiNoContentResponse({ description: 'Заявку видалено' })
  @ApiProblemResponses(400, 401, 403, 404)
  deleteTicket(@Param('ticketId', ParseIdPipe) id: number): Promise<void> {
    return this.tickets.delete(id);
  }

  @Post(':ticketId/status')
  @RequirePerms('ticket:change-status')
  @HttpCode(200) // нічого не створено, тому не 201
  @ApiOperation({
    summary: 'Змінити стан заявки',
    description: 'Хто взяв вільну заявку в роботу, стає її виконавцем.',
  })
  @ApiOkResponse({ description: 'Заявка з новим станом', type: TicketEntity })
  @ApiProblemResponses(400, 401, 403, 404, 409, 422)
  changeTicketStatus(
    @Param('ticketId', ParseIdPipe) id: number,
    @Body() dto: ChangeStatusDto,
    @CurrentUser() user: User,
  ): Promise<Ticket> {
    return this.tickets.changeStatus(id, dto.status, user);
  }
}
