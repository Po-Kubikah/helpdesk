import { UserEntity } from '../../users/dto/user.entity.js';

export class SessionEntity {
  accessToken!: string;

  /** Скільки секунд діє accessToken */
  expiresIn!: number;

  user!: UserEntity;
}

export class LiveTokenEntity {
  token!: string;
}
