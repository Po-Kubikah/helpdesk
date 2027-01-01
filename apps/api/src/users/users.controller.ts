import { Controller, Get } from '@nestjs/common';
import type { User } from './user.model.js';
import { DEMO_USER_ID, UsersService } from './users.service.js';

@Controller('users')
export class UsersController {
  constructor(private readonly users: UsersService) {}

  @Get('me')
  getCurrentUser(): User {
    return this.users.findOne(DEMO_USER_ID);
  }
}
