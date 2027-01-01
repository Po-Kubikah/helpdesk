import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { CurrentUser } from '../auth/decorators.js';
import { GRANTS } from '../auth/permissions.js';
import { ApiProblemResponses } from '../common/api-problem.js';
import { ProfileEntity } from './dto/profile.entity.js';
import type { User } from './user.model.js';

@ApiTags('users')
@Controller('users')
export class UsersController {
  @Get('me')
  @ApiOperation({
    summary: 'Поточний користувач',
    description: 'Користувач, якому належить токен, і його права.',
  })
  @ApiOkResponse({ description: 'Користувач', type: ProfileEntity })
  @ApiProblemResponses(401)
  getCurrentUser(@CurrentUser() user: User): ProfileEntity {
    return { ...user, permissions: [...GRANTS[user.role]] };
  }
}
