// 5000 заявок для перевірки пошуку й сторінок. Повторний запуск замінює їх
import { PRIORITIES, STATUSES } from '../src/tickets/ticket.model.js';
import { prisma } from './client.js';

const COUNT = 5000;
const PREFIX = 'Навчальна заявка';
const subjects = ['принтер', 'мережа', 'проєктор', 'пароль', 'клавіатура'];

const users = await prisma.user.findMany({ orderBy: { id: 'asc' } });
const students = users.filter((user) => user.role === 'student');
const teacher = users.find((user) => user.role === 'teacher');
if (!students.length || !teacher) {
  throw new Error('Спершу виконайте npm run db:seed');
}

await prisma.ticket.deleteMany({ where: { title: { startsWith: PREFIX } } });

const start = Date.parse('2026-01-01T00:00:00Z');
await prisma.ticket.createMany({
  data: Array.from({ length: COUNT }, (_, i) => ({
    title: `${PREFIX} ${i + 1}: ${subjects[i % subjects.length]}`,
    status: STATUSES[i % STATUSES.length],
    priority: PRIORITIES[(i * 7) % PRIORITIES.length],
    authorId: students[i % students.length].id,
    assigneeId: i % 3 === 0 ? teacher.id : null,
    // По 50 заявок з однаковою датою: так видно, навіщо другий ключ
    createdAt: new Date(start + Math.floor(i / 50) * 3_600_000),
  })),
});

const ticket = await prisma.ticket.findFirstOrThrow({
  where: { title: { startsWith: PREFIX } },
  orderBy: { id: 'asc' },
});
await prisma.comment.createMany({
  data: Array.from({ length: 120 }, (_, i) => ({
    ticketId: ticket.id,
    authorId: teacher.id,
    text: `Коментар ${i + 1}`,
  })),
});

console.log(`Створено заявок: ${COUNT}. 120 коментарів у заявки ${ticket.id}`);
await prisma.$disconnect();
