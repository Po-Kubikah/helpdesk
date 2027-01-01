import { cacheLife, cacheTag } from 'next/cache';
import { api, unwrap } from './api';

// Результат зберігається, тому питаємо API не під час кожного запиту
export async function getStats() {
  'use cache';
  cacheLife('minutes');
  cacheTag('stats'); // за цією назвою кеш можна скинути
  return unwrap(api.GET('/stats'));
}
