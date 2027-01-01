import {
  ConflictException,
  ForbiddenException,
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { can } from '../auth/permissions.js';
import { CLOCK, type Clock } from '../common/clock.js';
import type { Page } from '../common/page.js';
import { SecurityLog } from '../common/security-log.js';
import type { User } from '../users/user.model.js';
import { UsersService } from '../users/users.service.js';
import { TicketEvents } from './ticket-events.js';
import {
  type CreateTicketInput,
  newTicket,
  type UpdateTicketInput,
} from './ticket.inputs.js';
import {
  canTransition,
  STATUS_TRANSITIONS,
  type Ticket,
  type TicketStatus,
} from './ticket.model.js';
import { canChangeStatus, canEdit, canRead } from './ticket.policy.js';
import type { TicketsQuery } from './tickets.query.js';
import { TicketsRepository } from './tickets.repository.js';

@Injectable()
export class TicketsService {
  constructor(
    private readonly tickets: TicketsRepository,
    private readonly users: UsersService,
    private readonly events: TicketEvents,
    private readonly security: SecurityLog,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  findPage(query: TicketsQuery, user: User): Promise<Page<Ticket>> {
    const authorId = can(user, 'ticket:read-any') ? undefined : user.id;
    return this.tickets.findPage({ ...query, authorId });
  }

  async findOne(id: number, user: User): Promise<Ticket> {
    const ticket = this.found(id, await this.tickets.findById(id));
    if (canRead(user, ticket)) return ticket;
    this.security.record('foreign-ticket', { userId: user.id, ticketId: id });
    // Така сама відповідь, як для неіснуючої: 403 підтвердила б, що вона є
    return this.found(id, undefined);
  }

  create(input: CreateTicketInput, authorId: number): Promise<Ticket> {
    return this.tickets.create(newTicket(input, authorId, this.clock.now()));
  }

  async update(
    id: number,
    input: UpdateTicketInput,
    user: User,
  ): Promise<Ticket> {
    const current = await this.findOne(id, user);
    if (!canEdit(user, current, input)) {
      throw new ForbiddenException('Цю заявку ви змінити не можете');
    }
    if (input.assigneeId) await this.checkAssignee(input.assigneeId);
    const ticket = await this.save(id, input);
    this.events.emitChanged(id);
    return ticket;
  }

  async changeStatus(
    id: number,
    status: TicketStatus,
    user: User,
  ): Promise<Ticket> {
    const ticket = await this.findOne(id, user);
    if (!canChangeStatus(user, ticket)) {
      throw new ForbiddenException('Заявку веде інший виконавець');
    }
    if (!canTransition(ticket.status, status)) {
      throw new ConflictException({
        message: `Перехід ${ticket.status} → ${status} заборонено`,
        allowed: STATUS_TRANSITIONS[ticket.status],
      });
    }
    const changed = await this.tickets.changeStatus({
      id,
      from: ticket.status,
      to: status,
      assigneeId: ticket.assigneeId ?? user.id, // узяв вільну: вона твоя
      userId: user.id,
      at: this.clock.now().toISOString(),
    });
    if (!changed) {
      throw new ConflictException('Стан щойно змінив хтось інший');
    }
    this.events.emitChanged(id);
    return changed;
  }

  async delete(id: number): Promise<void> {
    if (!(await this.tickets.delete(id))) this.found(id, undefined);
    this.events.emitChanged(id);
  }

  private async save(
    id: number,
    changes: Partial<Omit<Ticket, 'id'>>,
  ): Promise<Ticket> {
    const updatedAt = this.clock.now().toISOString();
    return this.found(
      id,
      await this.tickets.update(id, { ...changes, updatedAt }),
    );
  }

  private found(id: number, ticket: Ticket | undefined): Ticket {
    if (!ticket) throw new NotFoundException(`Заявку ${id} не знайдено`);
    return ticket;
  }

  private async checkAssignee(id: number): Promise<void> {
    const role = (await this.users.find(id))?.role;
    if (role !== 'teacher' && role !== 'admin') {
      throw new UnprocessableEntityException({
        message: 'Дані не відповідають правилам',
        errors: [{ field: 'assigneeId', message: 'Такого виконавця немає' }],
      });
    }
  }
}
