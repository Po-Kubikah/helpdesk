// Підключення для сценаріїв у теці prisma
import 'dotenv/config';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../src/generated/prisma/client.js';

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });

// SQL=1 показує кожен запит до бази
export const prisma = new PrismaClient({
  adapter,
  log: process.env.SQL ? ['query'] : [],
});
