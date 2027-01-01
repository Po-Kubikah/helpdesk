import type { Metadata } from 'next';
import Link from 'next/link';
import { RegisterForm } from '../RegisterForm';

export const metadata: Metadata = { title: 'Реєстрація' };

export default function RegisterPage() {
  return (
    <>
      <h1>Реєстрація</h1>
      <RegisterForm />
      <p>
        Уже зареєстровані? <Link href="/login">Увійти</Link>
      </p>
    </>
  );
}
