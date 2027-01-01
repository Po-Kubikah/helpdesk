'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api, unwrap } from './api';
import { ticketQueries } from './queries';
import type { TicketStatus } from './ticket';

export function useChangeStatus(ticketId: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (status: TicketStatus) =>
      unwrap(
        api.POST('/tickets/{ticketId}/status', {
          params: { path: { ticketId } },
          body: { status },
        }),
      ),
    // І після успіху, і після помилки: при 409 на екрані застарілий стан.
    // Список теж застарів, тому скидаємо весь префікс
    onSettled: () =>
      client.invalidateQueries({ queryKey: ticketQueries.all() }),
  });
}

export function useAddComment(ticketId: number) {
  const client = useQueryClient();
  return useMutation({
    mutationFn: (text: string) =>
      unwrap(
        api.POST('/tickets/{ticketId}/comments', {
          params: { path: { ticketId } },
          body: { text },
        }),
      ),
    onSuccess: () => client.invalidateQueries(ticketQueries.comments(ticketId)),
  });
}
