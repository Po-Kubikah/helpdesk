import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, type Clock } from '../common/clock.js';
import { TicketEvents } from '../tickets/ticket-events.js';
import { TicketsService } from '../tickets/tickets.service.js';
import type { User } from '../users/user.model.js';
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

  async findFeed(
    ticketId: number,
    query: CommentsQuery,
    user: User,
  ): Promise<CommentFeed> {
    await this.tickets.findOne(ticketId, user); // 404, якщо немає або чужа
    return this.comments.findFeed(ticketId, query);
  }

  async create(ticketId: number, text: string, author: User): Promise<Comment> {
    await this.tickets.findOne(ticketId, author);
    const comment = await this.comments.create({
      ticketId,
      authorId: author.id,
      text,
      createdAt: this.clock.now().toISOString(),
    });
    this.events.emitChanged(ticketId);
    return comment;
  }
}
