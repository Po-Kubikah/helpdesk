'use client';

import { useQuery } from '@tanstack/react-query';
import { formatDate } from '@/lib/format';
import { ticketQueries } from '@/lib/queries';
import { CommentForm } from './CommentForm';
import { ErrorMessage } from './ErrorMessage';
import { Skeleton } from './Skeleton';

export function Comments({ ticketId }: { ticketId: number }) {
  const { data, error, refetch } = useQuery(ticketQueries.comments(ticketId));
  return (
    <section>
      <h2>Коментарі</h2>
      {!data && !error && <Skeleton rows={1} label="Завантажуємо коментарі" />}
      {error && (
        <ErrorMessage text={error.message} onRetry={() => void refetch()} />
      )}
      {data?.items.length === 0 && <p>Коментарів ще немає.</p>}
      {data?.items.map((comment) => (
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
      {/* Решту порцій додасть домашнє завдання з useInfiniteQuery */}
      {data?.nextCursor && (
        <p>Показано перші {data.items.length} коментарів.</p>
      )}
      <CommentForm ticketId={ticketId} />
    </section>
  );
}
