import type { components } from './api-types';

// Типи беремо з контракту API: зміниться сервер, і TypeScript це помітить
type Schemas = components['schemas'];
export type TicketStatus = Schemas['TicketStatus'];
export type Priority = Schemas['Priority'];
export type Ticket = Schemas['TicketEntity'];
export type Comment = Schemas['CommentEntity'];

// Record змушує підписати кожен варіант: забутий не скомпілюється
export const statusLabels: Record<TicketStatus, string> = {
  open: 'Відкрита',
  in_progress: 'У роботі',
  resolved: 'Вирішена',
  closed: 'Закрита',
};

export const priorityLabels: Record<Priority, string> = {
  low: 'Низький',
  medium: 'Середній',
  high: 'Високий',
  critical: 'Критичний',
};
