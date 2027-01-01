export type TicketStatus = 'open' | 'in_progress' | 'resolved' | 'closed';
export type Priority = 'low' | 'medium' | 'high' | 'critical';

export interface Ticket {
  id: number;
  title: string;
  description?: string;
  status: TicketStatus;
  priority: Priority;
  tags: string[];
  authorId: number;
  assigneeId: number | null;
  createdAt: string;
  updatedAt: string;
}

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
