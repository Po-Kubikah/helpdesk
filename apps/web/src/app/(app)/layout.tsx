import Link from 'next/link';
import { type ReactNode, Suspense } from 'react';
import { UserMenu } from '@/components/UserMenu';

// Дужки в назві теки (app) не потрапляють в адресу сторінки
export default function AppLayout({ children }: { children: ReactNode }) {
  return (
    <>
      <header className="site-header">
        <nav className="site-nav" aria-label="Головне меню">
          <Link href="/tickets" className="brand">
            Helpdesk
          </Link>
          <Link href="/tickets">Заявки</Link>
          <Link href="/help">Довідка</Link>
          <Suspense>
            <UserMenu />
          </Suspense>
        </nav>
      </header>
      <main>{children}</main>
    </>
  );
}
