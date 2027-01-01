import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators.js';
import { ApiProblemResponses } from '../common/api-problem.js';
import { UserEntity } from './dto/user.entity.js';
import type { User } from './user.model.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  @Get('me')
  @ApiOperation({
    summary: 'Поточний користувач',
    description: 'Користувач, якому належить токен.',
  })
  @ApiOkResponse({ description: 'Користувач', type: UserEntity })
  @ApiProblemResponses(401)
  getCurrentUser(@CurrentUser() user: User): User {
    return user;
  }
}
