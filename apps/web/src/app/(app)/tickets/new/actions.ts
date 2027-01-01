'use server';

import { updateTag } from 'next/cache';
import { redirect } from 'next/navigation';
import { addTicket } from '@/lib/mock';
import {
  createTicketSchema,
  type FieldErrors,
  type FieldName,
  toFieldErrors,
} from '@/lib/schemas/ticket';

export interface FormState {
  errors: FieldErrors;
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
  const values = {
    title: text(form, 'title'),
    description: text(form, 'description'),
    priority: text(form, 'priority'),
  };
  // Дію можна викликати й без нашої форми, тому перевіряємо завжди
  const result = createTicketSchema.safeParse(values);
  if (!result.success) return { errors: toFieldErrors(result.error), values };

  const ticket = await addTicket(result.data);
  updateTag('stats');
  redirect(`/tickets/${ticket.id}`);
}
