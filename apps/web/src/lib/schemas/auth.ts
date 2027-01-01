import { z } from 'zod';

const email = z.email('Вкажіть пошту').max(254);

export const loginSchema = z.object({
  email,
  password: z.string().min(1, 'Вкажіть пароль').max(128),
});

export const registerSchema = z.object({
  name: z.string().trim().min(1, 'Вкажіть ім’я').max(100),
  email,
  password: z
    .string()
    .min(10, 'Пароль має містити щонайменше 10 символів')
    .max(128, 'Пароль довший за 128 символів'),
});
