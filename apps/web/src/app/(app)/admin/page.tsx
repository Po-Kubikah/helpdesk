import type { Metadata } from 'next';
import { Suspense } from 'react';
import { Skeleton } from '@/components/Skeleton';
import { StatsPanel } from '@/components/StatsPanel';

export const metadata: Metadata = { title: 'Підсумки' };

export default function AdminPage() {
  return (
    <>
      <h1>Підсумки</h1>
      <Suspense fallback={<Skeleton rows={2} label="Рахуємо заявки" />}>
        <StatsPanel />
      </Suspense>
    </>
  );
}
