import { execSync } from 'node:child_process';
import { TEST_DATABASE_URL } from './environment.js';

// Один раз перед усіма HTTP-тестами: створює базу й накочує міграції
export default function setup(): void {
  execSync('npx prisma migrate deploy', {
    env: { ...process.env, DATABASE_URL: TEST_DATABASE_URL },
    stdio: 'pipe', // якщо не вийде, текст помилки покаже Vitest
  });
}
