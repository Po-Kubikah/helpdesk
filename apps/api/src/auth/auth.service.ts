import { Injectable } from '@nestjs/common';
import type { User } from '../users/user.model.js';
import { UsersService } from '../users/users.service.js';

// Навчальні токени. Справжній вхід з'явиться в уроці 54
const demoTokens: Record<string, number | undefined> = {
  'student-token': 1,
  'teacher-token': 2,
  'admin-token': 3,
};

@Injectable()
export class AuthService {
  constructor(private readonly users: UsersService) {}

  async verify(token: string): Promise<User | undefined> {
    const id = Object.hasOwn(demoTokens, token) ? demoTokens[token] : undefined;
    return id === undefined ? undefined : this.users.find(id);
  }
}
