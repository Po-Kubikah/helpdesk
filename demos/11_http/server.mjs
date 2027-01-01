// Навчальний сервер уроку 11. Запуск: node demos/11_http/server.mjs
import { createHash } from 'node:crypto';
import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

const port = 3000;
const slowMs = 1500;
const pageUrl = new URL('./index.html', import.meta.url);

const tickets = [
  { id: 1, title: 'Не працює проєктор', status: 'open', priority: 'high' },
  { id: 2, title: 'Немає мережі', status: 'in_progress', priority: 'critical' },
  { id: 3, title: 'Замінити клавіатуру', status: 'closed', priority: 'low' },
];

// Відповідь із даними. Якщо клієнт уже має цю версію, тіло не надсилаємо
function sendJson(req, res, data) {
  const body = JSON.stringify(data);
  const etag = `"${createHash('sha256').update(body).digest('hex').slice(0, 16)}"`;
  res.setHeader('ETag', etag);
  res.setHeader('Cache-Control', 'private, no-cache');

  if (req.headers['if-none-match'] === etag) {
    res.writeHead(304).end();
    return;
  }
  res.writeHead(200, { 'Content-Type': 'application/json; charset=utf-8' });
  res.end(body);
}

// Помилка у форматі RFC 9457
function sendProblem(res, status, title, detail) {
  res.writeHead(status, {
    'Content-Type': 'application/problem+json; charset=utf-8',
  });
  res.end(JSON.stringify({ type: 'about:blank', title, status, detail }));
}

async function readBody(req) {
  req.setEncoding('utf8');
  let text = '';
  for await (const chunk of req) text += chunk;
  return text;
}

async function createTicket(req, res) {
  let input;
  try {
    input = JSON.parse(await readBody(req));
  } catch {
    sendProblem(res, 400, 'Bad Request', 'Тіло запиту не є правильним JSON');
    return;
  }
  const title = typeof input?.title === 'string' ? input.title.trim() : '';
  if (title === '') {
    sendProblem(res, 422, 'Unprocessable Content', 'Поле title обов’язкове');
    return;
  }
  const ticket = {
    id: tickets.length + 1,
    title,
    status: 'open',
    priority: 'medium',
  };
  tickets.push(ticket);
  res.writeHead(201, {
    'Content-Type': 'application/json; charset=utf-8',
    Location: `/api/v1/tickets/${ticket.id}`,
  });
  res.end(JSON.stringify(ticket));
}

async function handle(req, res) {
  const { pathname } = new URL(req.url, `http://localhost:${port}`);
  const route = `${req.method} ${pathname}`;

  if (route === 'GET /') {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(await readFile(pageUrl));
    return;
  }
  if (route === 'GET /api/v1/tickets') {
    sendJson(req, res, {
      items: tickets,
      page: 1,
      pageSize: 20,
      total: tickets.length,
    });
    return;
  }
  if (route === 'POST /api/v1/tickets') {
    await createTicket(req, res);
    return;
  }
  if (route === 'GET /api/v1/slow') {
    await sleep(slowMs); // у Network це видно як довге очікування відповіді
    sendJson(req, res, { waitedMs: slowMs });
    return;
  }

  const id = /^GET \/api\/v1\/tickets\/(\d+)$/.exec(route)?.[1];
  const ticket = tickets.find((t) => t.id === Number(id));
  if (ticket) {
    sendJson(req, res, ticket);
    return;
  }
  sendProblem(res, 404, 'Not Found', `Немає ресурсу ${pathname}`);
}

const server = createServer((req, res) => {
  res.on('finish', () => {
    console.log(`${req.method} ${req.url} ${res.statusCode}`);
  });
  handle(req, res).catch((error) => {
    console.error(error);
    if (res.headersSent) res.destroy();
    else sendProblem(res, 500, 'Internal Server Error', 'Помилка сервера');
  });
});

server.listen(port, 'localhost', () => {
  console.log(`Відкрийте http://localhost:${port}`);
});
