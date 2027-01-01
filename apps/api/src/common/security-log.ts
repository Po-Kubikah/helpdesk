import { Injectable, Logger } from '@nestjs/common';

type SecurityEvent =
  | 'login-failed'
  | 'login-blocked'
  | 'refresh-reused'
  | 'forbidden'
  | 'foreign-ticket';

// Окремий журнал для подій, які варто помітити: підбір пароля, чужі заявки.
// Паролів, токенів і пошти тут не буває, лише номери користувачів
@Injectable()
export class SecurityLog {
  private readonly logger = new Logger('Security');

  record(event: SecurityEvent, details: Record<string, unknown>): void {
    this.logger.warn(JSON.stringify({ event, ...details }));
  }
}
