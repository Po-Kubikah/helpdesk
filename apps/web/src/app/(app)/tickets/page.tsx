import type { Metadata } from 'next';
import { connection } from 'next/server';
import { Suspense } from 'react';
import { Skeleton } from '@/components/Skeleton';
import { StatsPanel } from '@/components/StatsPanel';
import { TicketSearch } from '@/components/TicketSearch';
import { getTickets } from '@/lib/mock';
import { refreshStats } from './actions';

export const metadata: Metadata = { title: 'Заявки' };

async function Tickets() {
  await connection(); // дані потрібні свіжі, під час збірки їх не беремо
  return <TicketSearch tickets={await getTickets()} />;
}

export default function TicketsPage() {
  return (
    <>
      <h1>Заявки</h1>
      <StatsPanel />
      <form action={refreshStats}>
        <button type="submit">Оновити статистику</button>
      </form>
      <Suspense fallback={<Skeleton rows={3} label="Завантажуємо заявки" />}>
        <Tickets />
      </Suspense>
    </>
  );
}
