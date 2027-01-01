import { redirect } from 'next/navigation';

// Окремої головної сторінки немає: одразу показуємо заявки
export default function Home() {
  redirect('/tickets');
}
