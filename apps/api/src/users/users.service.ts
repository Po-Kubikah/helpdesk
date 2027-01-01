import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { User } from './user.model.js';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async find(id: number): Promise<User | undefined> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: { id: true, name: true, email: true, role: true },
    });
    return user ?? undefined;
  }
}
