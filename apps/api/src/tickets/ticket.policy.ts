import { can } from '../auth/permissions.js';
import type { User } from '../users/user.model.js';
import type { UpdateTicketInput } from './ticket.inputs.js';
import type { Ticket } from './ticket.model.js';

// Права на конкретну заявку. PermissionsGuard її не бачить, тому такі
// правила перевіряє сервіс. Функції чисті, тож тестувати їх легко

export const canRead = (user: User, ticket: Ticket): boolean =>
  ticket.authorId === user.id || can(user, 'ticket:read-any');

export function canEdit(
  user: User,
  ticket: Ticket,
  changes: UpdateTicketInput,
): boolean {
  if (changes.assigneeId !== undefined && !can(user, 'ticket:assign')) {
    return false;
  }
  // Автор виправляє заявку, доки її не взяли в роботу
  const isOwnOpen = ticket.authorId === user.id && ticket.status === 'open';
  return isOwnOpen || can(user, 'ticket:edit-any');
}

export function canChangeStatus(user: User, ticket: Ticket): boolean {
  if (can(user, 'ticket:change-any-status')) return true;
  const isFreeOrMine =
    ticket.assigneeId === null || ticket.assigneeId === user.id;
  return isFreeOrMine && can(user, 'ticket:change-status');
}
