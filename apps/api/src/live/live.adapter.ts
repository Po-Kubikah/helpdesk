import type { INestApplication } from '@nestjs/common';
import { IoAdapter } from '@nestjs/platform-socket.io';
import type { Server, ServerOptions } from 'socket.io';

// enableCors стосується лише HTTP-маршрутів, Socket.IO має власний CORS
export class LiveAdapter extends IoAdapter {
  constructor(
    app: INestApplication,
    private readonly origin: string,
  ) {
    super(app);
  }

  override createIOServer(port: number, options?: ServerOptions): Server {
    const withCors = { ...options, cors: { origin: this.origin } };
    return super.createIOServer(port, withCors);
  }
}
