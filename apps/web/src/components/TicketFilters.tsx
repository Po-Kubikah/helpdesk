import Form from 'next/form';
import type { Filters } from '@/lib/filters';
import { statusLabels } from '@/lib/ticket';

// Звичайна форма GET: поля стають параметрами адреси
export function TicketFilters({ filters }: { filters: Filters }) {
  return (
    <Form action="/tickets" className="filters">
      <label>
        Пошук
        <input
          type="search"
          name="q"
          maxLength={100}
          defaultValue={filters.q}
        />
      </label>
      <label>
        Стан
        <select name="status" defaultValue={filters.status ?? ''}>
          <option value="">Усі</option>
          {Object.entries(statusLabels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
      <button type="submit">Показати</button>
    </Form>
  );
}
