import { IsString, Length } from 'class-validator';
import { Trim } from '../../common/trim.js';

export class CreateCommentDto {
  @Trim()
  @IsString()
  @Length(1, 2000, { message: 'Коментар має містити від 1 до 2000 символів' })
  text!: string;
}
