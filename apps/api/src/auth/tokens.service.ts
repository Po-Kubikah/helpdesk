import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';

export const ACCESS_SECONDS = 10 * 60;
const LIVE_SECONDS = 60;

// Для чого видано токен. Токен живих оновлень до API не підійде
type Audience = 'api' | 'live';

@Injectable()
export class TokensService {
  constructor(private readonly jwt: JwtService) {}

  signAccess(userId: number): Promise<string> {
    return this.sign(userId, 'api', ACCESS_SECONDS);
  }

  signLive(userId: number): Promise<string> {
    return this.sign(userId, 'live', LIVE_SECONDS);
  }

  // Номер користувача або undefined, якщо токен чужий чи прострочений
  async verify(token: string, audience: Audience): Promise<number | undefined> {
    try {
      const payload = await this.jwt.verifyAsync<{ sub: string }>(token, {
        audience,
      });
      return Number(payload.sub);
    } catch {
      return undefined;
    }
  }

  // У токені лише номер. Роль щоразу беремо з бази, тому її зміна діє одразу
  private sign(userId: number, audience: Audience, expiresIn: number) {
    return this.jwt.signAsync(
      {},
      { subject: String(userId), audience, expiresIn },
    );
  }
}
