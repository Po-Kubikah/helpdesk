import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import type { User } from '../users/user.model.js';
import type { Comment } from './comment.model.js';
import type { CommentFeed } from './comments.repository.js';
import { CommentsService } from './comments.service.js';
import { CommentsQueryDto } from './dto/comments-query.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';

@Controller('tickets/:ticketId/comments')
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Get()
  listComments(
    @Param('ticketId', ParseIdPipe) ticketId: number,
    @Query() query: CommentsQueryDto,
  ): Promise<CommentFeed> {
    return this.comments.findFeed(ticketId, query);
  }

  @Post()
  createComment(
    @Param('ticketId', ParseIdPipe) ticketId: number,
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: User,
  ): Promise<Comment> {
    return this.comments.create(ticketId, dto.text, user.id);
  }
}
