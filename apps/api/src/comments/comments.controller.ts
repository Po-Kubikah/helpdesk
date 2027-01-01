import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Query,
} from '@nestjs/common';
import { DEMO_USER_ID } from '../users/users.service.js';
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
    @Param('ticketId', ParseIntPipe) ticketId: number,
    @Query() query: CommentsQueryDto,
  ): Promise<CommentFeed> {
    return this.comments.findFeed(ticketId, query);
  }

  @Post()
  createComment(
    @Param('ticketId', ParseIntPipe) ticketId: number,
    @Body() dto: CreateCommentDto,
  ): Promise<Comment> {
    return this.comments.create(ticketId, dto.text, DEMO_USER_ID);
  }
}
