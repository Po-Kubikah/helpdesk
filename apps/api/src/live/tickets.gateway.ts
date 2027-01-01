import {
  ConnectedSocket,
  MessageBody,
  type OnGatewayConnection,
  type OnGatewayInit,
  SubscribeMessage,
  WebSocketGateway,
} from '@nestjs/websockets';
import type { DefaultEventsMap, Namespace, Socket } from 'socket.io';
import { AuthService } from '../auth/auth.service.js';
import { TicketEvents } from '../tickets/ticket-events.js';
import { TicketsService } from '../tickets/tickets.service.js';
import type { User } from '../users/user.model.js';

type NoEvents = DefaultEventsMap;
type LiveSocket = Socket<NoEvents, NoEvents, NoEvents, { user: User }>;
type LiveServer = Namespace<NoEvents, NoEvents, NoEvents, { user: User }>;

const MAX_CONNECTION_MS = 10 * 60 * 1000;

const room = (ticketId: number) => `ticket:${ticketId}`;

// Повідомлення може надіслати будь-хто, тому перевіряємо й тип
const isId = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) > 0;

@WebSocketGateway({ namespace: 'tickets' })
export class TicketsGateway implements OnGatewayInit, OnGatewayConnection {
  constructor(
    private readonly auth: AuthService,
    private readonly tickets: TicketsService,
    private readonly events: TicketEvents,
  ) {}

  afterInit(server: LiveServer): void {
    // Токен надійшов в тілі рукостискання, а не в адресі: адреси пишуть у журнали.
    // Хто підключається, перевіряємо один раз: до першої події
    server.use((socket, next) => {
      this.identify(socket).then(
        (known) => next(known ? undefined : new Error('unauthorized')),
        () => next(new Error('unavailable')),
      );
    });
    // Подія «тонка»: лише номер. Самі дані клієнт візьме через API,
    // де права перевіряють для кожного запиту
    this.events.changed.subscribe((ticketId) => {
      server.to(room(ticketId)).emit('ticket.changed', { ticketId });
    });
  }

  // Вхід перевірено лише на початку, тому час від часу розриваємо зв'язок.
  // Клієнт одразу підключиться знову вже з новим токеном
  handleConnection(socket: LiveSocket): void {
    const timer = setTimeout(() => socket.conn.close(), MAX_CONNECTION_MS);
    socket.on('disconnect', () => clearTimeout(timer));
  }

  // Повернене значення Socket.IO надсилає як підтвердження
  @SubscribeMessage('join')
  async join(
    @ConnectedSocket() socket: LiveSocket,
    @MessageBody() ticketId: unknown,
  ): Promise<{ ok: boolean }> {
    if (!isId(ticketId) || !(await this.canRead(ticketId, socket.data.user))) {
      return { ok: false };
    }
    await socket.join(room(ticketId));
    return { ok: true };
  }

  private async canRead(ticketId: number, user: User): Promise<boolean> {
    try {
      await this.tickets.findOne(ticketId, user);
      return true;
    } catch {
      return false; // заявки немає або вона чужа
    }
  }

  private async identify(socket: LiveSocket): Promise<boolean> {
    const { token } = socket.handshake.auth;
    const user =
      typeof token === 'string' ? await this.auth.verifyLive(token) : undefined;
    if (!user) return false;
    socket.data.user = user;
    return true;
  }
}
