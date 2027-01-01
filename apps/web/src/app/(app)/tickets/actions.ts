'use server';

import { updateTag } from 'next/cache';

// updateTag скидає кеш негайно: той, хто натиснув, одразу бачить нове.
// revalidateTag оновив би дані у фоні, а показав би спершу старі
export async function refreshStats(): Promise<void> {
  await Promise.resolve();
  updateTag('stats');
}
