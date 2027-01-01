import Link from 'next/link';

export default function NotFound() {
  return (
    <main>
      <h1>Такої сторінки немає</h1>
      <p>
        <Link href="/tickets">До списку заявок</Link>
      </p>
    </main>
  );
}
