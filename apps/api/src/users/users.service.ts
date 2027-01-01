import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import type { User } from './user.model.js';

// Хеш пароля сюди не входить, тож випадково у відповідь не потрапить
const publicFields = { id: true, name: true, email: true, role: true };

export interface NewUser {
  name: string;
  email: string;
  passwordHash: string;
}

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  create(input: NewUser): Promise<User> {
    // Роль не приймаємо: нового користувача база робить студентом
    return this.prisma.user.create({ data: input, select: publicFields });
  }

  async findByEmail(
    email: string,
  ): Promise<(User & { passwordHash: string | null }) | undefined> {
    const user = await this.prisma.user.findUnique({
      where: { email },
      select: { ...publicFields, passwordHash: true },
    });
    return user ?? undefined;
  }

  async find(id: number): Promise<User | undefined> {
    const user = await this.prisma.user.findUnique({
      where: { id },
      select: publicFields,
    });
    return user ?? undefined;
  }
}
