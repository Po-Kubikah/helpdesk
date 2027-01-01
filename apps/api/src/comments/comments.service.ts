import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, type Clock } from '../common/clock.js';
import { TicketEvents } from '../tickets/ticket-events.js';
import { TicketsService } from '../tickets/tickets.service.js';
import type { Comment } from './comment.model.js';
import {
  type CommentFeed,
  type CommentsQuery,
  CommentsRepository,
} from './comments.repository.js';

@Injectable()
export class CommentsService {
  constructor(
    private readonly comments: CommentsRepository,
    private readonly tickets: TicketsService,
    private readonly events: TicketEvents,
    @Inject(CLOCK) private readonly clock: Clock,
  ) {}

  async findFeed(ticketId: number, query: CommentsQuery): Promise<CommentFeed> {
    await this.tickets.findOne(ticketId); // 404, якщо заявки немає
    return this.comments.findFeed(ticketId, query);
  }

  async create(
    ticketId: number,
    text: string,
    authorId: number,
  ): Promise<Comment> {
    await this.tickets.findOne(ticketId);
    const comment = await this.comments.create({
      ticketId,
      authorId,
      text,
      createdAt: this.clock.now().toISOString(),
    });
    this.events.emitChanged(ticketId);
    return comment;
  }
}
