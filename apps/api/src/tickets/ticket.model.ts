// Із масиву отримуємо і тип, і перелік для перевірки під час роботи
export const STATUSES = ['open', 'in_progress', 'resolved', 'closed'] as const;
export const PRIORITIES = ['low', 'medium', 'high', 'critical'] as const;

export type TicketStatus = (typeof STATUSES)[number];
export type Priority = (typeof PRIORITIES)[number];

export interface Ticket {
  readonly id: number;
  title: string;
  description?: string; // поля може не бути
  status: TicketStatus;
  priority: Priority;
  tags: string[];
  readonly authorId: number;
  assigneeId: number | null; // поле є завжди, але виконавця може не бути
  readonly createdAt: string; // час у форматі ISO 8601
  updatedAt: string;
}

// Куди можна перейти з кожного стану
export const STATUS_TRANSITIONS: Record<TicketStatus, readonly TicketStatus[]> =
  {
    open: ['in_progress'],
    in_progress: ['resolved'],
    resolved: ['closed', 'in_progress'], // заявку можна повернути в роботу
    closed: [], // кінцевий стан
  };

export function canTransition(from: TicketStatus, to: TicketStatus): boolean {
  return STATUS_TRANSITIONS[from].includes(to);
}

// Сюди код доходить, лише якщо в switch забули варіант
function assertNever(value: never): never {
  throw new Error(`Неочікуване значення: ${String(value)}`);
}

// За скільки годин треба розв'язати заявку
export function slaHours(priority: Priority): number {
  switch (priority) {
    case 'low':
      return 72;
    case 'medium':
      return 24;
    case 'high':
      return 8;
    case 'critical':
      return 2;
    default:
      return assertNever(priority);
  }
}
