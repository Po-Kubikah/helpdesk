import { api } from '@/lib/api';

export async function UserMenu() {
  const { data: user } = await api.GET('/users/me');
  if (!user) return null;
  return (
    <form method="post" action="/api/logout" className="user-menu">
      <span>{user.name}</span>
      <button type="submit">Вийти</button>
    </form>
  );
}
