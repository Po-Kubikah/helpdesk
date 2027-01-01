import type { User } from '../../src/users/user.model.js';
import type { UsersService } from '../../src/users/users.service.js';

export const users: User[] = [
  { id: 1, name: 'Олена', email: 'olena@example.com', role: 'student' },
  { id: 2, name: 'Андрій', email: 'andrii@example.com', role: 'teacher' },
  { id: 3, name: 'Марія', email: 'mariia@example.com', role: 'admin' },
];

// Замінює UsersService у тестах: база не потрібна
export const usersStub = {
  find: (id: number) => Promise.resolve(users.find((user) => user.id === id)),
} as UsersService;

export const [student, teacher, admin] = users;
