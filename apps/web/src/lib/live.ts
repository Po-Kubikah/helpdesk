'use client';

import { useQueryClient } from '@tanstack/react-query';
import { useEffect, useState } from 'react';
import { io } from 'socket.io-client';
import { api, unwrap } from './api';
import { ticketQueries } from './queries';

const url = process.env.NEXT_PUBLIC_LIVE_URL ?? 'http://localhost:3000';

// Тримає дані заявки свіжими, доки відкрито її сторінку
export function useTicketLive(ticketId: number): boolean {
  const client = useQueryClient();
  const [isLive, setIsLive] = useState(false);

  useEffect(() => {
    const socket = io(`${url}/tickets`, {
      // Функція, а не значення: для кожного підключення свіжий токен
      auth: (send) => {
        unwrap(api.POST('/auth/live-token')).then(send, () => send({}));
      },
    });
    // Подія каже лише, що щось змінилося. Дані TanStack Query візьме з API
    const refresh = () =>
      client.invalidateQueries({ queryKey: ticketQueries.all() });

    // connect настає і після відновлення зв'язку. Події за час розриву
    // втрачено, тому знову заходимо в кімнату й питаємо свіжі дані
    socket.on('connect', () => {
      socket.emit('join', ticketId, ({ ok }: { ok: boolean }) => {
        setIsLive(ok);
        void refresh();
      });
    });
    socket.on('ticket.changed', () => void refresh());
    socket.on('disconnect', () => setIsLive(false));

    return () => {
      socket.disconnect();
    };
  }, [client, ticketId]);

  return isLive;
}
