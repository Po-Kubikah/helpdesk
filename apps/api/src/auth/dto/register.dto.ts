import { IsEmail, IsString, Length, MaxLength } from 'class-validator';
import { Trim } from '../../common/trim.js';
import { NormalizeEmail } from './login.dto.js';

// Поля role тут немає навмисно: хто його надішле, отримає 422
export class RegisterDto {
  @Trim()
  @IsString()
  @Length(1, 100, { message: 'Ім’я має містити від 1 до 100 символів' })
  name!: string;

  @NormalizeEmail()
  @IsEmail({}, { message: 'Вкажіть пошту' })
  @MaxLength(254)
  email!: string;

  @IsString()
  @Length(10, 128, { message: 'Пароль має містити від 10 до 128 символів' })
  password!: string;
}
