import Link from 'next/link';
import { requireUser } from '@/lib/user';

const roleLabels = {
  student: 'студент',
  teacher: 'викладач',
  admin: 'адміністратор',
};

export async function UserMenu() {
  const user = await requireUser();
  return (
    <>
      {user.permissions.includes('stats:read') && (
        <Link href="/admin">Підсумки</Link>
      )}
      <form method="post" action="/api/logout" className="user-menu">
        <span>
          {user.name}, {roleLabels[user.role]}
        </span>
        <button type="submit">Вийти</button>
      </form>
    </>
  );
}
