import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service.js';
import { PRIORITIES, STATUSES } from '../tickets/ticket.model.js';
import type { StatsEntity } from './dto/stats.entity.js';

// База повертає лише ті групи, де щось є. Решту доповнюємо нулями
function fill<K extends string>(
  keys: readonly K[],
  rows: { key: K; count: number }[],
): Record<K, number> {
  const entries = keys.map((key) => [
    key,
    rows.find((row) => row.key === key)?.count ?? 0,
  ]);
  return Object.fromEntries(entries) as Record<K, number>;
}

@Injectable()
export class StatsService {
  constructor(private readonly prisma: PrismaService) {}

  async getStats(): Promise<StatsEntity> {
    const [total, statuses, priorities] = await Promise.all([
      this.prisma.ticket.count(),
      this.prisma.ticket.groupBy({ by: ['status'], _count: true }),
      this.prisma.ticket.groupBy({ by: ['priority'], _count: true }),
    ]);
    return {
      total,
      byStatus: fill(
        STATUSES,
        statuses.map((row) => ({ key: row.status, count: row._count })),
      ),
      byPriority: fill(
        PRIORITIES,
        priorities.map((row) => ({ key: row.priority, count: row._count })),
      ),
    };
  }
}
