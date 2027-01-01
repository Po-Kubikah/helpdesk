import { Body, Controller, HttpCode, Post, Req, Res } from '@nestjs/common';
import {
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiSecurity,
  ApiTags,
} from '@nestjs/swagger';
import type { Request, Response } from 'express';
import { ApiProblemResponses } from '../common/api-problem.js';
import { UserEntity } from '../users/dto/user.entity.js';
import type { User } from '../users/user.model.js';
import { AuthService, type Session } from './auth.service.js';
import { CurrentUser, Public } from './decorators.js';
import { LoginDto } from './dto/login.dto.js';
import { RegisterDto } from './dto/register.dto.js';
import { LiveTokenEntity, SessionEntity } from './dto/session.entity.js';
import { clearRefresh, readRefresh, writeRefresh } from './refresh-cookie.js';
import { TokensService } from './tokens.service.js';

@ApiTags('auth')
@Controller('auth')
export class AuthController {
  constructor(
    private readonly auth: AuthService,
    private readonly tokens: TokensService,
  ) {}

  @Post('register')
  @Public()
  @ApiSecurity({})
  @ApiOperation({
    summary: 'Зареєструватися',
    description: 'Новий користувач завжди студент.',
  })
  @ApiCreatedResponse({ description: 'Створено', type: UserEntity })
  @ApiProblemResponses(400, 409, 422)
  register(@Body() dto: RegisterDto): Promise<User> {
    return this.auth.register(dto);
  }

  @Post('login')
  @Public()
  @HttpCode(200)
  @ApiSecurity({})
  @ApiOperation({
    summary: 'Увійти',
    description: 'Refresh-токен надходить у cookie, а не в тілі відповіді.',
  })
  @ApiOkResponse({ description: 'Сесію почато', type: SessionEntity })
  @ApiProblemResponses(400, 401, 422, 429)
  async login(
    @Body() dto: LoginDto,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SessionEntity> {
    return this.reply(res, await this.auth.login(dto));
  }

  @Post('refresh')
  @Public()
  @HttpCode(200)
  @ApiSecurity({})
  @ApiOperation({
    summary: 'Продовжити сесію',
    description: 'Потрібна cookie. Старий refresh-токен більше не діє.',
  })
  @ApiOkResponse({ description: 'Сесію продовжено', type: SessionEntity })
  @ApiProblemResponses(401)
  async refresh(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<SessionEntity> {
    return this.reply(res, await this.auth.refresh(readRefresh(req)));
  }

  @Post('logout')
  @Public()
  @HttpCode(204)
  @ApiSecurity({})
  @ApiOperation({
    summary: 'Вийти',
    description: 'Завершує сесію цього пристрою.',
  })
  @ApiNoContentResponse({ description: 'Сесію завершено' })
  async logout(
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ): Promise<void> {
    await this.auth.logout(readRefresh(req));
    clearRefresh(res);
  }

  @Post('live-token')
  @HttpCode(200)
  @ApiOperation({
    summary: 'Токен для живих оновлень',
    description: 'Діє одну хвилину й лише для підключення Socket.IO.',
  })
  @ApiOkResponse({ description: 'Токен', type: LiveTokenEntity })
  @ApiProblemResponses(401)
  async createLiveToken(@CurrentUser() user: User): Promise<LiveTokenEntity> {
    return { token: await this.tokens.signLive(user.id) };
  }

  private reply(res: Response, { refresh, body }: Session): SessionEntity {
    writeRefresh(res, refresh);
    res.setHeader('Cache-Control', 'no-store'); // у відповіді є токен
    return body;
  }
}
