import { Injectable } from '@nestjs/common';
import { Subject } from 'rxjs';

// Сервіси повідомляють «заявка змінилася», не знаючи, хто це почує.
// Завдяки цьому TicketsService не залежить від WebSocket
@Injectable()
export class TicketEvents {
  private readonly subject = new Subject<number>();
  readonly changed = this.subject.asObservable();

  emitChanged(ticketId: number): void {
    this.subject.next(ticketId);
  }
}
