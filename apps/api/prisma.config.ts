import 'dotenv/config';
import { defineConfig } from 'prisma/config';

export default defineConfig({
  schema: 'prisma/schema.prisma',
  migrations: { path: 'prisma/migrations', seed: 'tsx prisma/seed.ts' },
  // Для prisma generate адреса не потрібна, тому її може не бути
  datasource: { url: process.env.DATABASE_URL ?? '' },
});
