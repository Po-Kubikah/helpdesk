import { Injectable } from '@nestjs/common';
import { InMemoryRepository } from '../common/in-memory.repository.js';
import type { Comment } from './comment.model.js';
import type {
  CommentFeed,
  CommentsQuery,
  CommentsRepository,
} from './comments.repository.js';

@Injectable()
export class InMemoryCommentsRepository
  extends InMemoryRepository<Comment>
  implements CommentsRepository
{
  async findFeed(
    ticketId: number,
    { cursor = 0, limit }: CommentsQuery,
  ): Promise<CommentFeed> {
    const rest = (await this.findAll()).filter(
      (comment) => comment.ticketId === ticketId && comment.id > cursor,
    );
    const items = rest.slice(0, limit);
    const hasMore = rest.length > limit;
    return { items, nextCursor: hasMore ? items[items.length - 1].id : null };
  }
}
