import type { Metadata } from 'next';
import Link from 'next/link';
import { Suspense } from 'react';
import { LoginForm } from '../LoginForm';

export const metadata: Metadata = { title: 'Вхід' };

export default function LoginPage() {
  return (
    <>
      <h1>Вхід</h1>
      {/* Форма читає адресу сторінки, а її під час збірки ще немає */}
      <Suspense>
        <LoginForm />
      </Suspense>
      <p>
        Ще немає облікового запису?{' '}
        <Link href="/register">Зареєструватися</Link>
      </p>
    </>
  );
}
