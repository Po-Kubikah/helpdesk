import { Injectable } from '@nestjs/common';
import type { Page } from '../common/page.js';
import type { Prisma } from '../generated/prisma/client.js';
import { PrismaService } from '../prisma/prisma.service.js';
import type { Ticket } from './ticket.model.js';
import { buildOrderBy, buildWhere } from './tickets.prisma-query.js';
import type { TicketsQuery } from './tickets.query.js';
import type { StatusChange, TicketsRepository } from './tickets.repository.js';

const withTags = {
  tags: { select: { tag: true }, orderBy: { tag: { name: 'asc' } } },
} satisfies Prisma.TicketInclude;

type Row = Prisma.TicketGetPayload<{ include: typeof withTags }>;

// Рядок бази перетворюємо на модель, якою користується решта коду
function toTicket(row: Row): Ticket {
  return {
    ...row,
    description: row.description ?? undefined,
    tags: row.tags.map(({ tag }) => tag.name),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}

const createTags = (names: string[]) =>
  names.map((name) => ({
    tag: { connectOrCreate: { where: { name }, create: { name } } },
  }));

@Injectable()
export class PrismaTicketsRepository implements TicketsRepository {
  constructor(private readonly prisma: PrismaService) {}

  async findPage(query: TicketsQuery): Promise<Page<Ticket>> {
    const { page, pageSize } = query;
    const where = buildWhere(query);
    const [rows, total] = await this.prisma.$transaction([
      this.prisma.ticket.findMany({
        where,
        orderBy: buildOrderBy(query.sort),
        skip: (page - 1) * pageSize,
        take: pageSize,
        include: withTags,
      }),
      this.prisma.ticket.count({ where }),
    ]);
    return { items: rows.map(toTicket), page, pageSize, total };
  }

  async findById(id: number): Promise<Ticket | undefined> {
    const row = await this.prisma.ticket.findUnique({
      where: { id },
      include: withTags,
    });
    return row ? toTicket(row) : undefined;
  }

  async create({ tags, ...data }: Omit<Ticket, 'id'>): Promise<Ticket> {
    return toTicket(
      await this.prisma.ticket.create({
        data: { ...data, tags: { create: createTags(tags) } },
        include: withTags,
      }),
    );
  }

  async update(
    id: number,
    { tags, ...changes }: Partial<Omit<Ticket, 'id'>>,
  ): Promise<Ticket> {
    return toTicket(
      await this.prisma.ticket.update({
        where: { id },
        data: {
          ...changes,
          tags: tags && { deleteMany: {}, create: createTags(tags) },
        },
        include: withTags,
      }),
    );
  }

  // Стан і коментар змінюються разом або не змінюються зовсім
  changeStatus(change: StatusChange): Promise<Ticket | undefined> {
    const { id, from, to, assigneeId, userId, at } = change;
    return this.prisma.$transaction(async (tx) => {
      const { count } = await tx.ticket.updateMany({
        where: { id, status: from }, // хтось міг змінити стан раніше за нас
        data: { status: to, assigneeId, updatedAt: at },
      });
      if (count === 0) return undefined;
      await tx.comment.create({
        data: {
          ticketId: id,
          authorId: userId,
          text: `Стан: ${from} → ${to}`,
          createdAt: at,
        },
      });
      const row = await tx.ticket.findUniqueOrThrow({
        where: { id },
        include: withTags,
      });
      return toTicket(row);
    });
  }

  async delete(id: number): Promise<boolean> {
    const { count } = await this.prisma.ticket.deleteMany({ where: { id } });
    return count > 0;
  }
}
