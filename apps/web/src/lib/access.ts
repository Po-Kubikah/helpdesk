import type { components } from './api-types';
import type { Ticket } from './ticket';

export type User = components['schemas']['ProfileEntity'];
export type Permission = components['schemas']['Permission'];

// Підказує, чи показувати кнопки. Права щоразу перевіряє сервер,
// тому змінити цей код у браузері нічого не дасть
export function canChangeStatus(user: User, ticket: Ticket): boolean {
  if (user.permissions.includes('ticket:change-any-status')) return true;
  const isFreeOrMine =
    ticket.assigneeId === null || ticket.assigneeId === user.id;
  return isFreeOrMine && user.permissions.includes('ticket:change-status');
}
