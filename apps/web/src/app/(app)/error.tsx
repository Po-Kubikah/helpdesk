'use client';

import { ErrorMessage } from '@/components/ErrorMessage';

// Next.js показує цей екран замість сторінки, яка завершилася помилкою.
// Текст помилки сервера сюди не потрапляє: там можуть бути подробиці
export default function ErrorPage({ retry }: { retry: () => void }) {
  return (
    <>
      <h1>Не вдалося завантажити дані</h1>
      <ErrorMessage
        text="Перевірте, чи запущено сервер, і повторіть."
        onRetry={retry}
      />
    </>
  );
}
