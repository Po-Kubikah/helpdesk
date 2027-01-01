'use server';

import { redirect } from 'next/navigation';
import { api, ApiError, unwrap } from '@/lib/api';
import {
  createTicketSchema,
  type FieldErrors,
  type FieldName,
  toFieldErrors,
} from '@/lib/schemas/ticket';
import { requireUser } from '@/lib/user';

export interface FormState {
  errors: FieldErrors;
  failure?: string; // помилка, що не стосується окремого поля
  values: Record<FieldName, string>; // щоб введене не зникло після помилки
}

const text = (form: FormData, name: FieldName) => {
  const value = form.get(name);
  return typeof value === 'string' ? value : '';
};

export async function createTicket(
  _previous: FormState,
  form: FormData,
): Promise<FormState> {
  // Серверна дія це відкрита адреса: її викличуть і без нашої сторінки
  await requireUser();
  const values = {
    title: text(form, 'title'),
    description: text(form, 'description'),
    priority: text(form, 'priority'),
  };
  // Дію можна викликати й без нашої форми, тому перевіряємо завжди
  const result = createTicketSchema.safeParse(values);
  if (!result.success) return { errors: toFieldErrors(result.error), values };

  let id: number;
  try {
    const ticket = await unwrap(api.POST('/tickets', { body: result.data }));
    id = ticket.id;
  } catch (error) {
    if (!(error instanceof ApiError)) throw error;
    // 422 містить перелік полів, тож показуємо помилки біля них
    const errors = Object.fromEntries(
      error.fields.map(({ field, message }) => [field, message]),
    );
    return { errors, failure: error.message, values };
  }
  redirect(`/tickets/${id}`); // поза try: redirect працює через виняток
}
