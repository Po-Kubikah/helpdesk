import { defineConfig, devices } from '@playwright/test';

const databaseUrl =
  process.env.TEST_DATABASE_URL ??
  'postgresql://helpdesk:helpdesk@localhost:5432/helpdesk_test';

// Робочу базу не чіпаємо: сценарій створює користувачів і заявки
if (!new URL(databaseUrl).pathname.endsWith('_test')) {
  throw new Error('Назва тестової бази має закінчуватися на _test');
}

// Playwright сам запускає обидва сервери й зупиняє їх наприкінці
export default defineConfig({
  testDir: 'e2e',
  use: {
    ...devices['Desktop Chrome'],
    baseURL: 'http://localhost:3001',
    trace: 'retain-on-failure', // після збою покаже кожен крок
  },
  webServer: [
    {
      command: 'npm run db:deploy && npm start',
      cwd: '../api',
      url: 'http://localhost:3000/health/ready',
      env: {
        DATABASE_URL: databaseUrl,
        JWT_SECRET: 'ключ-лише-для-тестів-32-знаки-або-більше',
      },
    },
    { command: 'npm start', url: 'http://localhost:3001/login' },
  ],
});
