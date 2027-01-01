import { ApiProperty } from '@nestjs/swagger';
import type { Comment } from '../comment.model.js';

export class CommentEntity implements Comment {
  id!: number;
  ticketId!: number;
  authorId!: number;
  text!: string;

  @ApiProperty({ format: 'date-time' })
  createdAt!: string;
}

export class CommentFeedEntity {
  items!: CommentEntity[];

  /** Номер для наступної порції. null означає кінець */
  @ApiProperty({ type: 'integer', nullable: true })
  nextCursor!: number | null;
}
