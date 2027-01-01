'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useActionState } from 'react';
import { register } from './actions';

export function RegisterForm() {
  const [state, action, pending] = useActionState(register, {
    name: '',
    email: '',
  });
  const client = useQueryClient();
  return (
    <form action={action} onSubmit={() => client.clear()}>
      <label className="field">
        Ім’я
        <input
          name="name"
          autoComplete="name"
          required
          maxLength={100}
          defaultValue={state.name}
        />
      </label>
      <label className="field">
        Пошта
        <input
          type="email"
          name="email"
          autoComplete="username"
          required
          defaultValue={state.email}
        />
      </label>
      <label className="field">
        Пароль, від 10 символів
        <input
          type="password"
          name="password"
          autoComplete="new-password"
          required
          minLength={10}
          maxLength={128}
        />
      </label>
      <p className="error" role="alert">
        {state.message}
      </p>
      <button type="submit" disabled={pending}>
        {pending ? 'Створюємо…' : 'Зареєструватися'}
      </button>
    </form>
  );
}
