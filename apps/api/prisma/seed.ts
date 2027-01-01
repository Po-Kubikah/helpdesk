import { hashPassword } from '../src/auth/passwords.js';
import type { Prisma } from '../src/generated/prisma/client.js';
import { prisma } from './client.js';

// Навчальні користувачі. Адреси example.com нікому не належать
const users: Prisma.UserCreateInput[] = [
  { name: 'Олена', email: 'olena@example.com', role: 'student' },
  { name: 'Андрій', email: 'andrii@example.com', role: 'teacher' },
  { name: 'Марія', email: 'mariia@example.com', role: 'admin' },
  { name: 'Богдан', email: 'bohdan@example.com', role: 'student' },
];

const withTag = (name: string) => ({
  create: {
    tag: { connectOrCreate: { where: { name }, create: { name } } },
  },
});

// Пароль навчальний і відомий усім, тому лише для своєї бази
const passwordHash = await hashPassword('demo-password-2027');

// upsert створює запис лише тоді, коли його ще немає
for (const user of users) {
  await prisma.user.upsert({
    where: { email: user.email },
    update: { passwordHash },
    create: { ...user, passwordHash },
  });
}

const byEmail = (email: string) => ({ connect: { email } });

// У заявок немає унікальної назви, тому просто перевіряємо, чи є хоч одна
if ((await prisma.ticket.count()) === 0) {
  await prisma.ticket.create({
    data: {
      title: 'Не працює проєктор',
      description: 'Вмикається, але показує синій екран.',
      priority: 'high',
      author: byEmail('olena@example.com'),
      tags: withTag('техніка'),
    },
  });
  await prisma.ticket.create({
    data: {
      title: 'Немає мережі в лабораторії',
      priority: 'critical',
      status: 'in_progress',
      author: byEmail('bohdan@example.com'),
      assignee: byEmail('andrii@example.com'),
      tags: withTag('мережа'),
      comments: {
        create: {
          text: 'Перевіряємо комутатор',
          author: byEmail('andrii@example.com'),
        },
      },
    },
  });
  await prisma.ticket.create({
    data: {
      title: 'Замінити клавіатуру',
      priority: 'low',
      status: 'closed',
      author: byEmail('olena@example.com'),
      assignee: byEmail('andrii@example.com'),
      tags: withTag('техніка'),
    },
  });
}

console.log(
  `Користувачів: ${await prisma.user.count()}, заявок: ${await prisma.ticket.count()}`,
);
await prisma.$disconnect();
