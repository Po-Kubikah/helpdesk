import Link from 'next/link';

// Те саме всередині меню: сюди веде й сторінка, на яку бракує прав
export default function NotFound() {
  return (
    <>
      <h1>Такої сторінки немає</h1>
      <p>
        <Link href="/tickets">До списку заявок</Link>
      </p>
    </>
  );
}
