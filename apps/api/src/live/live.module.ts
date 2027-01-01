import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module.js';
import { TicketsModule } from '../tickets/tickets.module.js';
import { TicketsGateway } from './tickets.gateway.js';

@Module({
  imports: [AuthModule, TicketsModule],
  providers: [TicketsGateway],
})
export class LiveModule {}
