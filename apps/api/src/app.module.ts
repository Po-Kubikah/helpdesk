import { Module } from '@nestjs/common';
import { CommentsModule } from './comments/comments.module.js';
import { TicketsModule } from './tickets/tickets.module.js';
import { UsersModule } from './users/users.module.js';

@Module({ imports: [TicketsModule, CommentsModule, UsersModule] })
export class AppModule {}
