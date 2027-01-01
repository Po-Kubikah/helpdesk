import { ApiProperty } from '@nestjs/swagger';
import {
  ArrayMaxSize,
  ArrayUnique,
  IsArray,
  IsIn,
  IsString,
  Length,
  MaxLength,
} from 'class-validator';
import { Trim } from '../../common/trim.js';
import { IfPresent } from '../../common/validation.js';
import type { CreateTicketInput } from '../ticket.inputs.js';
import { PRIORITIES, type Priority } from '../ticket.model.js';

export class CreateTicketDto implements CreateTicketInput {
  @Trim()
  @IsString()
  @Length(1, 120, { message: 'Назва має містити від 1 до 120 символів' })
  title!: string;

  @IfPresent()
  @IsString()
  @MaxLength(4000, { message: 'Опис довший за 4000 символів' })
  description?: string;

  @ApiProperty({ enum: PRIORITIES, enumName: 'Priority' })
  @IsIn(PRIORITIES, { message: `Пріоритет: ${PRIORITIES.join(', ')}` })
  priority!: Priority;

  @IfPresent()
  @Trim()
  @IsArray()
  @ArrayMaxSize(10)
  @ArrayUnique()
  @IsString({ each: true })
  @Length(1, 30, { each: true })
  tags?: string[];
}
