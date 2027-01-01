import { ConflictException, NotFoundException } from '@nestjs/common';
import { Prisma } from '../generated/prisma/client.js';

// Відомі помилки бази стають зрозумілими відповідями, решта лишається 500
export function fromPrisma(error: unknown): unknown {
  if (!(error instanceof Prisma.PrismaClientKnownRequestError)) return error;
  switch (error.code) {
    case 'P2002':
      return new ConflictException('Запис із таким значенням уже існує');
    case 'P2003':
      return new ConflictException('Пов’язаного запису не існує');
    case 'P2025':
      return new NotFoundException('Запису не знайдено');
    default:
      return error;
  }
}
