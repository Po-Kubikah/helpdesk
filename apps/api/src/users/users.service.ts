import { Injectable, NotFoundException } from '@nestjs/common';
import type { User } from './user.model.js';

// Поки немає входу, усі запити виконує цей користувач
export const DEMO_USER_ID = 1;

const users: User[] = [
  { id: 1, name: 'Олена', email: 'olena@example.com', role: 'student' },
  { id: 2, name: 'Андрій', email: 'andrii@example.com', role: 'teacher' },
  { id: 3, name: 'Марія', email: 'mariia@example.com', role: 'admin' },
];

@Injectable()
export class UsersService {
  find(id: number): User | undefined {
    return users.find((user) => user.id === id);
  }

  findOne(id: number): User {
    const user = this.find(id);
    if (!user) throw new NotFoundException(`Користувача ${id} не знайдено`);
    return user;
  }
}
