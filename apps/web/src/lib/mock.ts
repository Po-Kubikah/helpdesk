import type { CreateTicket } from './schemas/ticket';
import type { Ticket } from './ticket';

// Тимчасові дані. В уроці 45 їх замінить API
const initial: Ticket[] = [
  {
    id: 1,
    title: 'Не працює проєктор',
    description: 'Вмикається, але показує синій екран.',
    status: 'open',
    priority: 'high',
    tags: ['техніка'],
    authorId: 1,
    assigneeId: null,
    createdAt: '2027-01-11T08:30:00.000Z',
    updatedAt: '2027-01-11T08:30:00.000Z',
  },
  {
    id: 2,
    title: 'Немає мережі в лабораторії',
    status: 'in_progress',
    priority: 'critical',
    tags: ['мережа'],
    authorId: 4,
    assigneeId: 2,
    createdAt: '2027-01-12T07:15:00.000Z',
    updatedAt: '2027-01-12T09:00:00.000Z',
  },
  {
    id: 3,
    title: 'Замінити клавіатуру',
    status: 'closed',
    priority: 'low',
    tags: ['техніка'],
    authorId: 1,
    assigneeId: 2,
    createdAt: '2027-01-08T12:00:00.000Z',
    updatedAt: '2027-01-09T10:20:00.000Z',
  },
];

// globalThis: сторінки й серверні дії мають бачити той самий масив
const store = globalThis as unknown as { mockTickets?: Ticket[] };
const tickets = (store.mockTickets ??= initial);

// Затримка замінює справжню мережу: із нею видно скелетон
const delay = (ms: number) => new Promise((done) => setTimeout(done, ms));

export async function getTickets(): Promise<Ticket[]> {
  await delay(800);
  return tickets;
}

export function getTicket(id: number): Promise<Ticket | undefined> {
  return Promise.resolve(tickets.find((ticket) => ticket.id === id));
}

export async function addTicket(input: CreateTicket): Promise<Ticket> {
  await delay(500);
  const now = new Date().toISOString();
  const ticket: Ticket = {
    ...input,
    id: tickets.length + 1,
    status: 'open',
    tags: [],
    authorId: 1,
    assigneeId: null,
    createdAt: now,
    updatedAt: now,
  };
  tickets.unshift(ticket);
  return ticket;
}
