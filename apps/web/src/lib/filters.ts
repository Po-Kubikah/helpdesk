import { z } from 'zod';

// Фільтри живуть в адресі: посилання можна надіслати, а «Назад» працює.
// catch: хибне значення в адресі не ламає сторінку, а замінюється
export const filtersSchema = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  q: z.string().trim().max(100).catch(''),
  status: z
    .enum(['open', 'in_progress', 'resolved', 'closed'])
    .optional()
    .catch(undefined),
});

export type Filters = z.infer<typeof filtersSchema>;

// Адреса списку без зайвих параметрів
export function ticketsHref({ page, q, status }: Filters): string {
  const params = new URLSearchParams();
  if (q) params.set('q', q);
  if (status) params.set('status', status);
  if (page > 1) params.set('page', String(page));
  const query = params.toString();
  return query ? `/tickets?${query}` : '/tickets';
}
