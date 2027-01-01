import { Transform } from 'class-transformer';
import { IsEmail, IsString, MaxLength } from 'class-validator';

// Olena@Example.com і olena@example.com для нас одна пошта
export const NormalizeEmail = () =>
  Transform(({ value }: { value: unknown }) =>
    typeof value === 'string' ? value.trim().toLowerCase() : value,
  );

export class LoginDto {
  @NormalizeEmail()
  @IsEmail({}, { message: 'Вкажіть пошту' })
  @MaxLength(254)
  email!: string;

  @IsString()
  @MaxLength(128)
  password!: string;
}
