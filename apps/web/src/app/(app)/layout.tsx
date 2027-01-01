import Link from 'next/link';
import type { ReactNode } from 'react';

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
        </nav>
      </header>
      <main>{children}</main>
    </>
  );
}
