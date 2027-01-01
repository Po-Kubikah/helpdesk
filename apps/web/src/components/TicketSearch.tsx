'use client';

import { useState } from 'react';
import type { Ticket } from '@/lib/ticket';
import { TicketCard } from './TicketCard';

// Клієнтський компонент: отримує готовий список і фільтрує його в браузері
export function TicketSearch({ tickets }: { tickets: Ticket[] }) {
  const [text, setText] = useState('');
  const found = tickets.filter((ticket) =>
    ticket.title.toLowerCase().includes(text.trim().toLowerCase()),
  );
  return (
    <>
      <label className="field">
        Пошук за назвою
        <input
          type="search"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
      </label>
      {found.length === 0 && <p>Нічого не знайдено.</p>}
      <ul className="ticket-list">
        {found.map((ticket) => (
          <li key={ticket.id}>
            <TicketCard ticket={ticket} />
          </li>
        ))}
      </ul>
    </>
  );
}
