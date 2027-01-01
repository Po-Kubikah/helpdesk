import { InMemoryRepository } from './common/in-memory.repository.js';
import { newTicket } from './tickets/ticket.inputs.js';
import {
  canTransition,
  slaHours,
  type Ticket,
} from './tickets/ticket.model.js';

const tickets = new InMemoryRepository<Ticket>();

const ticket = await tickets.create(
  newTicket({ title: 'Не працює проєктор', priority: 'high' }, 1, new Date()),
);

console.log(`Заявка ${ticket.id}: ${ticket.title}, стан ${ticket.status}`);
console.log(`Розв'язати за ${slaHours(ticket.priority)} год`);
console.log(`open → in_progress: ${canTransition('open', 'in_progress')}`);
console.log(`closed → open: ${canTransition('closed', 'open')}`);
