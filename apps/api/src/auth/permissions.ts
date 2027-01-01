import type { Role } from '../users/user.model.js';

export const PERMISSIONS = [
  'ticket:read-any', // без цього права видно лише свої заявки
  'ticket:edit-any',
  'ticket:assign',
  'ticket:change-status', // свої як виконавця або ще нічиї
  'ticket:change-any-status',
  'ticket:delete',
  'stats:read',
] as const;
export type Permission = (typeof PERMISSIONS)[number];

// Код питає про право, а не про роль. Нова роль змінить лише цю таблицю
export const GRANTS: Record<Role, readonly Permission[]> = {
  student: [],
  teacher: ['ticket:read-any', 'ticket:change-status'],
  admin: PERMISSIONS,
};

export const can = (user: { role: Role }, permission: Permission): boolean =>
  GRANTS[user.role].includes(permission);
