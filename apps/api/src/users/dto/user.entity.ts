import { ApiProperty } from '@nestjs/swagger';
import { ROLES, type Role, type User } from '../user.model.js';

export class UserEntity implements User {
  id!: number;
  name!: string;
  email!: string;

  @ApiProperty({ enum: ROLES, enumName: 'Role' })
  role!: Role;
}
