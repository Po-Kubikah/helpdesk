'use client';

import { useChangeStatus } from '@/lib/mutations';
import { nextStatuses, statusLabels, type Ticket } from '@/lib/ticket';

export function StatusActions({ ticket }: { ticket: Ticket }) {
  const { mutate, isPending, error } = useChangeStatus(ticket.id);
  const next = nextStatuses[ticket.status];
  return (
    <>
      {next.length > 0 && (
        <div className="actions">
          <span>Перевести в стан:</span>
          {next.map((status) => (
            <button
              key={status}
              type="button"
              disabled={isPending}
              onClick={() => mutate(status)}
            >
              {statusLabels[status]}
            </button>
          ))}
        </div>
      )}
      {error && (
        <p className="error" role="alert">
          {error.message}
        </p>
      )}
    </>
  );
}
