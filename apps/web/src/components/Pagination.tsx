import Link from 'next/link';
import { type Filters, ticketsHref } from '@/lib/filters';

interface Props {
  filters: Filters;
  pages: number;
}

export function Pagination({ filters, pages }: Props) {
  const { page } = filters;
  if (pages < 2) return null;
  return (
    <nav className="pagination" aria-label="Сторінки">
      {page > 1 && (
        <Link href={ticketsHref({ ...filters, page: page - 1 })}>
          Попередня
        </Link>
      )}
      <span>
        Сторінка {page} з {pages}
      </span>
      {page < pages && (
        <Link href={ticketsHref({ ...filters, page: page + 1 })}>Наступна</Link>
      )}
    </nav>
  );
}
