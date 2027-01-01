import {
  ConnectedSocket,
  MessageBody,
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

const room = (ticketId: number) => `ticket:${ticketId}`;

// Повідомлення може надіслати будь-хто, тому перевіряємо й тип
const isId = (value: unknown): value is number =>
  Number.isInteger(value) && Number(value) > 0;

@WebSocketGateway({ namespace: 'tickets' })
export class TicketsGateway implements OnGatewayInit {
  constructor(
    private readonly auth: AuthService,
    private readonly tickets: TicketsService,
    private readonly events: TicketEvents,
  ) {}

  afterInit(server: LiveServer): void {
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

  // Повернене значення Socket.IO надсилає як підтвердження
  @SubscribeMessage('join')
  async join(
    @ConnectedSocket() socket: LiveSocket,
    @MessageBody() ticketId: unknown,
  ): Promise<{ ok: boolean }> {
    if (!isId(ticketId) || !(await this.exists(ticketId))) {
      return { ok: false };
    }
    await socket.join(room(ticketId));
    return { ok: true };
  }

  private async exists(ticketId: number): Promise<boolean> {
    try {
      await this.tickets.findOne(ticketId);
      return true;
    } catch {
      return false; // заявки немає
    }
  }

  private async identify(socket: LiveSocket): Promise<boolean> {
    const { token } = socket.handshake.auth;
    const user =
      typeof token === 'string' ? await this.auth.verify(token) : undefined;
    if (!user) return false;
    socket.data.user = user;
    return true;
  }
}
