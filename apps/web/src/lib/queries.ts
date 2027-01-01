import { queryOptions } from '@tanstack/react-query';
import { api, unwrap } from './api';
import type { Filters } from './filters';

// Усі ключі в одному місці. Вони вкладені: ['tickets'] охоплює і списки,
// і заявки, і коментарі, тому скинути можна все одразу
export const ticketQueries = {
  all: () => ['tickets'] as const,

  list: ({ page, q, status }: Filters) =>
    queryOptions({
      queryKey: [...ticketQueries.all(), 'list', { page, q, status }],
      queryFn: ({ signal }) =>
        unwrap(
          api.GET('/tickets', {
            params: { query: { page, status, q: q || undefined } },
            signal, // TanStack Query сам скасує непотрібний запит
          }),
        ),
    }),

  detail: (ticketId: number) =>
    queryOptions({
      queryKey: [...ticketQueries.all(), 'detail', ticketId],
      queryFn: ({ signal }) =>
        unwrap(
          api.GET('/tickets/{ticketId}', {
            params: { path: { ticketId } },
            signal,
          }),
        ),
    }),

  comments: (ticketId: number) =>
    queryOptions({
      queryKey: [...ticketQueries.all(), 'comments', ticketId],
      queryFn: ({ signal }) =>
        unwrap(
          api.GET('/tickets/{ticketId}/comments', {
            params: { path: { ticketId }, query: { limit: 50 } },
            signal,
          }),
        ),
    }),
};
