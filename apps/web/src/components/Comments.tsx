'use client';

import { useEffect, useState } from 'react';
import { api, ApiError, unwrap } from '@/lib/api';
import { formatDate } from '@/lib/format';
import type { Comment } from '@/lib/ticket';
import { ErrorMessage } from './ErrorMessage';
import { Skeleton } from './Skeleton';

type State =
  | { kind: 'loading' }
  | { kind: 'error'; message: string }
  | { kind: 'ready'; comments: Comment[] };

// Запит із браузера вручну. В уроці 47 усе це замінить TanStack Query
function useComments(ticketId: number) {
  const [state, setState] = useState<State>({ kind: 'loading' });
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const { items } = await unwrap(
          api.GET('/tickets/{ticketId}/comments', {
            params: { path: { ticketId }, query: { limit: 50 } },
            signal: controller.signal,
          }),
        );
        setState({ kind: 'ready', comments: items });
      } catch (error) {
        if (controller.signal.aborted) return;
        const message =
          error instanceof ApiError ? error.message : 'Невідома помилка';
        setState({ kind: 'error', message });
      }
    }
    void load();
    // Заявку змінили або закрили: стара відповідь уже не потрібна
    return () => controller.abort();
  }, [ticketId, attempt]);

  const retry = () => {
    setState({ kind: 'loading' });
    setAttempt((count) => count + 1);
  };
  return { state, retry };
}

export function Comments({ ticketId }: { ticketId: number }) {
  const { state, retry } = useComments(ticketId);
  return (
    <section>
      <h2>Коментарі</h2>
      {state.kind === 'loading' && (
        <Skeleton rows={1} label="Завантажуємо коментарі" />
      )}
      {state.kind === 'error' && (
        <ErrorMessage text={state.message} onRetry={retry} />
      )}
      {state.kind === 'ready' && state.comments.length === 0 && (
        <p>Коментарів ще немає.</p>
      )}
      {state.kind === 'ready' &&
        state.comments.map((comment) => (
          <article key={comment.id} className="card">
            <p>{comment.text}</p>
            <p className="meta">
              <span>Користувач № {comment.authorId}</span>
              <time dateTime={comment.createdAt}>
                {formatDate(comment.createdAt)}
              </time>
            </p>
          </article>
        ))}
    </section>
  );
}
