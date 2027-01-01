import { Controller, Get } from '@nestjs/common';
import { CurrentUser } from '../auth/decorators.js';
import type { User } from './user.model.js';

@Controller('users')
export class UsersController {
  @Get('me')
  getCurrentUser(@CurrentUser() user: User): User {
    return user;
  }
}
