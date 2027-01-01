import { Body, Controller, Get, Param, Post, Query } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiOkResponse,
  ApiOperation,
  ApiTags,
} from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators.js';
import { ApiProblemResponses } from '../common/api-problem.js';
import { ParseIdPipe } from '../common/parse-id.pipe.js';
import type { User } from '../users/user.model.js';
import type { Comment } from './comment.model.js';
import type { CommentFeed } from './comments.repository.js';
import { CommentsService } from './comments.service.js';
import { CommentEntity, CommentFeedEntity } from './dto/comment.entity.js';
import { CommentsQueryDto } from './dto/comments-query.dto.js';
import { CreateCommentDto } from './dto/create-comment.dto.js';

@ApiTags('comments')
@Controller('tickets/:ticketId/comments')
export class CommentsController {
  constructor(private readonly comments: CommentsService) {}

  @Get()
  @ApiOperation({
    summary: 'Коментарі до заявки',
    description: 'Від старих до нових.',
  })
  @ApiOkResponse({ description: 'Порція коментарів', type: CommentFeedEntity })
  @ApiProblemResponses(400, 401, 404, 422)
  listComments(
    @Param('ticketId', ParseIdPipe) ticketId: number,
    @Query() query: CommentsQueryDto,
    @CurrentUser() user: User,
  ): Promise<CommentFeed> {
    return this.comments.findFeed(ticketId, query, user);
  }

  @Post()
  @ApiOperation({
    summary: 'Додати коментар',
    description: 'Автора визначає сервер за токеном.',
  })
  @ApiCreatedResponse({ description: 'Коментар додано', type: CommentEntity })
  @ApiProblemResponses(400, 401, 404, 422)
  createComment(
    @Param('ticketId', ParseIdPipe) ticketId: number,
    @Body() dto: CreateCommentDto,
    @CurrentUser() user: User,
  ): Promise<Comment> {
    return this.comments.create(ticketId, dto.text, user);
  }
}
