import Link from 'next/link';

export default function TicketNotFound() {
  return (
    <>
      <h1>Такої заявки немає</h1>
      <p>Можливо, її видалили або в адресі помилка.</p>
      <p>
        <Link href="/tickets">До списку заявок</Link>
      </p>
    </>
  );
}
