'use client';

import { type FocusEvent, useActionState, useState } from 'react';
import {
  createTicketSchema,
  type FieldErrors,
  type FieldName,
} from '@/lib/schemas/ticket';
import { priorityLabels } from '@/lib/ticket';
import { createTicket, type FormState } from './actions';

const initial: FormState = {
  errors: {},
  values: { title: '', description: '', priority: 'medium' },
};

export function NewTicketForm() {
  const [state, action, pending] = useActionState(createTicket, initial);
  const [checked, setChecked] = useState<FieldErrors>({});
  // Свіжа перевірка в браузері важливіша за попередню відповідь сервера
  const errors = { ...state.errors, ...checked };

  // Підказка одразу після виходу з поля. Остаточно все перевіряє сервер
  function check(event: FocusEvent<HTMLInputElement | HTMLTextAreaElement>) {
    const name = event.target.name as FieldName;
    const result = createTicketSchema.shape[name].safeParse(event.target.value);
    setChecked({ ...checked, [name]: result.error?.issues[0].message });
  }

  // Атрибути, за якими читач екрана пов'язує помилку з полем
  const describe = (name: FieldName) => ({
    id: name,
    name,
    defaultValue: state.values[name],
    'aria-invalid': Boolean(errors[name]),
    'aria-describedby': errors[name] ? `${name}-error` : undefined,
  });

  // Рядок є завжди, навіть порожній. Інакше кнопка зсунулася б під час
  // натискання, і клік не спрацював би
  const message = (name: FieldName) => (
    <p id={`${name}-error`} className="error" role="alert">
      {errors[name]}
    </p>
  );

  return (
    <form action={action} noValidate onSubmit={() => setChecked({})}>
      <div className="field">
        <label htmlFor="title">Назва</label>
        <input {...describe('title')} onBlur={check} />
        {message('title')}
      </div>
      <div className="field">
        <label htmlFor="description">Опис, необов’язково</label>
        <textarea {...describe('description')} rows={5} onBlur={check} />
        {message('description')}
      </div>
      <div className="field">
        <label htmlFor="priority">Пріоритет</label>
        {/* key: інакше після помилки список повернувся б до першого варіанта */}
        <select key={state.values.priority} {...describe('priority')}>
          {Object.entries(priorityLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        {message('priority')}
      </div>
      <p className="error" role="alert">
        {state.failure}
      </p>
      <button type="submit" disabled={pending}>
        {pending ? 'Надсилаємо…' : 'Створити заявку'}
      </button>
    </form>
  );
}
