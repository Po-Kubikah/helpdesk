import type { Metadata } from 'next';
import { NewTicketForm } from './NewTicketForm';

export const metadata: Metadata = { title: 'Нова заявка' };

export default function NewTicketPage() {
  return (
    <>
      <h1>Нова заявка</h1>
      <NewTicketForm />
    </>
  );
}
