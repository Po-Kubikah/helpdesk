import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { RequirePerms } from '../auth/decorators.js';
import { ApiProblemResponses } from '../common/api-problem.js';
import { StatsEntity } from './dto/stats.entity.js';
import { StatsService } from './stats.service.js';

@ApiTags('stats')
@Controller('stats')
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get()
  @RequirePerms('stats:read')
  @ApiOperation({
    summary: 'Кількість заявок за станом і пріоритетом',
    description: 'Лише числа, без даних заявок.',
  })
  @ApiOkResponse({ description: 'Підсумки', type: StatsEntity })
  @ApiProblemResponses(401, 403)
  getStats(): Promise<StatsEntity> {
    return this.stats.getStats();
  }
}
