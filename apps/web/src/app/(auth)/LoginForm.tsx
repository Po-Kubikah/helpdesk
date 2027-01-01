'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useSearchParams } from 'next/navigation';
import { useActionState } from 'react';
import { login } from './actions';

export function LoginForm() {
  const [state, action, pending] = useActionState(login, {
    name: '',
    email: '',
  });
  const next = useSearchParams().get('next') ?? '/tickets';
  const client = useQueryClient();
  return (
    // Кеш міг лишитися від іншого користувача, чия сесія завершилася
    <form action={action} onSubmit={() => client.clear()}>
      <input type="hidden" name="next" value={next} />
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
        Пароль
        <input
          type="password"
          name="password"
          autoComplete="current-password"
          required
        />
      </label>
      <p className="error" role="alert">
        {state.message}
      </p>
      <button type="submit" disabled={pending}>
        {pending ? 'Входимо…' : 'Увійти'}
      </button>
    </form>
  );
}
