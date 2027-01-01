'use client';

import { type SyntheticEvent, useState } from 'react';
import { useAddComment } from '@/lib/mutations';

export function CommentForm({ ticketId }: { ticketId: number }) {
  const [text, setText] = useState('');
  const { mutate, isPending, error } = useAddComment(ticketId);

  function submit(event: SyntheticEvent) {
    event.preventDefault();
    // Поле очищуємо лише після успіху, інакше при збої текст зник би
    mutate(text, { onSuccess: () => setText('') });
  }

  return (
    <form onSubmit={submit}>
      <label className="field">
        Новий коментар
        <textarea
          rows={3}
          maxLength={2000}
          value={text}
          disabled={isPending}
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      <p className="error" role="alert">
        {error?.message}
      </p>
      <button type="submit" disabled={isPending || text.trim() === ''}>
        {isPending ? 'Надсилаємо…' : 'Додати коментар'}
      </button>
    </form>
  );
}
