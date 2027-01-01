import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiProblemResponses } from '../common/api-problem.js';
import { StatsEntity } from './dto/stats.entity.js';
import { StatsService } from './stats.service.js';

@ApiTags('stats')
@Controller('stats')
export class StatsController {
  constructor(private readonly stats: StatsService) {}

  @Get()
  @ApiOperation({
    summary: 'Кількість заявок за станом і пріоритетом',
    description: 'Лише числа, без даних заявок.',
  })
  @ApiOkResponse({ description: 'Підсумки', type: StatsEntity })
  @ApiProblemResponses(401)
  getStats(): Promise<StatsEntity> {
    return this.stats.getStats();
  }
}
