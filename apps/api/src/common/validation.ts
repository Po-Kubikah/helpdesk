import {
  type ValidationError,
  UnprocessableEntityException,
  ValidationPipe,
} from '@nestjs/common';
import { ValidateIf } from 'class-validator';

export interface FieldError {
  field: string;
  message: string;
}

// Помилки вкладених полів отримують шлях на зразок tags.0
function flatten(errors: ValidationError[], parent = ''): FieldError[] {
  return errors.flatMap((error) => {
    const field = parent + error.property;
    const own = Object.values(error.constraints ?? {}).map((message) => ({
      field,
      message,
    }));
    return [...own, ...flatten(error.children ?? [], `${field}.`)];
  });
}

export function createValidationPipe(): ValidationPipe {
  return new ValidationPipe({
    whitelist: true, // поле без декоратора не потрапить до обробника
    forbidNonWhitelisted: true, // і клієнт дізнається про це
    transform: true, // обробник отримує екземпляр DTO
    exceptionFactory: (errors) =>
      new UnprocessableEntityException({
        message: 'Дані не відповідають правилам',
        errors: flatten(errors),
      }),
  });
}

// Поля може не бути, але null не приймаємо. @IsOptional() пропустив би й null
export const IfPresent = () =>
  ValidateIf((_object, value) => value !== undefined);
