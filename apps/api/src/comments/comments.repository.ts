import type { Comment } from './comment.model.js';

export interface CommentsQuery {
  cursor?: number; // номер останнього отриманого коментаря
  limit: number;
}

export interface CommentFeed {
  items: Comment[];
  nextCursor: number | null; // null: далі нічого немає
}

export abstract class CommentsRepository {
  abstract findFeed(
    ticketId: number,
    query: CommentsQuery,
  ): Promise<CommentFeed>;
  abstract create(data: Omit<Comment, 'id'>): Promise<Comment>;
}
