import { createHash, randomBytes, randomUUID } from 'node:crypto';
import { Inject, Injectable } from '@nestjs/common';
import { CLOCK, type Clock } from '../common/clock.js';
import { SecurityLog } from '../common/security-log.js';
import { PrismaService } from '../prisma/prisma.service.js';

const SESSION_DAYS = 7;

export interface IssuedRefresh {
  token: string;
  userId: number;
  expiresAt: Date;
}

// Витік бази не дасть увійти: у ній лише хеші. Токен має 256 випадкових
// бітів, його не підібрати, тому повільний Argon2 тут не потрібен
const sha256 = (token: string) =>
  createHash('sha256').update(token).digest('hex');

@Injectable()
export class SessionsService {
  constructor(
    private readonly prisma: PrismaService,
    @Inject(CLOCK) private readonly clock: Clock,
    private readonly security: SecurityLog,
  ) {}

  async start(userId: number): Promise<IssuedRefresh> {
    const now = this.clock.now();
    await this.prisma.refreshToken.deleteMany({
      where: { userId, expiresAt: { lte: now } }, // прибираємо старе
    });
    const expiresAt = new Date(now.getTime() + SESSION_DAYS * 86_400_000);
    return this.issue(this.prisma, {
      userId,
      familyId: randomUUID(),
      expiresAt,
    });
  }

  // Міняє старий токен на новий. Кожен токен діє один раз
  rotate(token: string): Promise<IssuedRefresh | undefined> {
    const tokenHash = sha256(token);
    const now = this.clock.now();
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.refreshToken.updateMany({
        where: { tokenHash, revokedAt: null, expiresAt: { gt: now } },
        data: { revokedAt: now },
      });
      const row = await tx.refreshToken.findUnique({ where: { tokenHash } });
      if (!row) return undefined;
      if (count === 1) return this.issue(tx, row);

      // Токен уже використали. Хтось із двох його вкрав, а хто саме,
      // невідомо, тому завершуємо всю сесію
      await tx.refreshToken.updateMany({
        where: { familyId: row.familyId, revokedAt: null },
        data: { revokedAt: now },
      });
      this.security.record('refresh-reused', { userId: row.userId });
      return undefined;
    });
  }

  async end(token: string): Promise<void> {
    const row = await this.prisma.refreshToken.findUnique({
      where: { tokenHash: sha256(token) },
    });
    if (!row) return;
    await this.prisma.refreshToken.updateMany({
      where: { familyId: row.familyId, revokedAt: null },
      data: { revokedAt: this.clock.now() },
    });
  }

  // Строк успадковується: після семи днів доведеться увійти знову
  private async issue(
    db: Pick<PrismaService, 'refreshToken'>,
    {
      userId,
      familyId,
      expiresAt,
    }: {
      userId: number;
      familyId: string;
      expiresAt: Date;
    },
  ): Promise<IssuedRefresh> {
    const token = randomBytes(32).toString('base64url');
    await db.refreshToken.create({
      data: { tokenHash: sha256(token), userId, familyId, expiresAt },
    });
    return { token, userId, expiresAt };
  }
}
