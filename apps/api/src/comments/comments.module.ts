import { Module } from '@nestjs/common';
import { TicketsModule } from '../tickets/tickets.module.js';
import { CommentsController } from './comments.controller.js';
import { CommentsRepository } from './comments.repository.js';
import { CommentsService } from './comments.service.js';
import { InMemoryCommentsRepository } from './in-memory-comments.repository.js';

@Module({
  imports: [TicketsModule],
  controllers: [CommentsController],
  providers: [
    CommentsService,
    { provide: CommentsRepository, useClass: InMemoryCommentsRepository },
  ],
})
export class CommentsModule {}
