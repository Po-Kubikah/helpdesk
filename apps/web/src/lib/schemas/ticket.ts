import { z } from 'zod';

// Одна схема для браузера й сервера, тож правила не розійдуться
export const createTicketSchema = z.object({
  title: z
    .string()
    .trim()
    .min(1, 'Вкажіть назву')
    .max(120, 'Назва довша за 120 символів'),
  description: z
    .string()
    .trim()
    .max(4000, 'Опис довший за 4000 символів')
    .transform((text) => text || undefined), // порожній опис не зберігаємо
  priority: z.enum(['low', 'medium', 'high', 'critical'], {
    error: 'Оберіть пріоритет',
  }),
});

export type CreateTicket = z.infer<typeof createTicketSchema>;
export type FieldName = keyof CreateTicket;
export type FieldErrors = Partial<Record<FieldName, string>>;

// Перша помилка кожного поля
export function toFieldErrors(error: z.ZodError<CreateTicket>): FieldErrors {
  const { fieldErrors } = z.flattenError(error);
  return {
    title: fieldErrors.title?.[0],
    description: fieldErrors.description?.[0],
    priority: fieldErrors.priority?.[0],
  };
}
