import { ApiProperty } from '@nestjs/swagger';
import { type Permission, PERMISSIONS } from '../../auth/permissions.js';
import { UserEntity } from './user.entity.js';

export class ProfileEntity extends UserEntity {
  @ApiProperty({ enum: PERMISSIONS, enumName: 'Permission', isArray: true })
  permissions!: Permission[];
}
