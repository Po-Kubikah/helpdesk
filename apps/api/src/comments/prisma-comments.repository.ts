import { Injectable } from '@nestjs/common';
import type { Comment as Row } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Comment } from './comment.model.js';
import type {
  CommentFeed,
  CommentsQuery,
  CommentsRepository,
} from './comments.repository.js';

const toComment = (row: Row): Comment => ({
  ...row,
  createdAt: row.createdAt.toISOString(),
});

@Injectable()
export class PrismaCommentsRepository implements CommentsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findFeed(
    ticketId: number,
    { cursor, limit }: CommentsQuery,
  ): Promise<CommentFeed> {
    const rows = await this.prisma.comment.findMany({
      where: { ticketId, id: { gt: cursor } },
      orderBy: { id: 'asc' },
      take: limit + 1, // зайвий запис означає, що є наступна порція
    });
    const items = rows.slice(0, limit).map(toComment);
    const hasMore = rows.length > limit;
    return { items, nextCursor: hasMore ? items[items.length - 1].id : null };
  }

  async create(data: Omit<Comment, 'id'>): Promise<Comment> {
    return toComment(await this.prisma.comment.create({ data }));
  }
}
