// Окрема база: тести стирають у ній усе
export const TEST_DATABASE_URL =
  process.env.TEST_DATABASE_URL ??
  'postgresql://helpdesk:helpdesk@localhost:5432/helpdesk_test';

// Захист від помилки в налаштуваннях: робочу базу не чіпаємо
if (!new URL(TEST_DATABASE_URL).pathname.endsWith('_test')) {
  throw new Error('Назва тестової бази має закінчуватися на _test');
}

process.env.DATABASE_URL = TEST_DATABASE_URL;
process.env.JWT_SECRET = 'ключ-лише-для-тестів-32-знаки-або-більше';
