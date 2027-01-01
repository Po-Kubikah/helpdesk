// Часовий пояс задано явно: сервер і браузер покажуть той самий текст
const dateTime = new Intl.DateTimeFormat('uk-UA', {
  dateStyle: 'medium',
  timeStyle: 'short',
  timeZone: 'Europe/Kyiv',
});

export const formatDate = (iso: string) => dateTime.format(new Date(iso));
