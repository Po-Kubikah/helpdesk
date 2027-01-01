import { hash, verify } from 'argon2';

// Argon2id (бібліотека обирає його сама), параметри з рекомендацій OWASP: 19 МіБ пам'яті й два проходи.
// Підбирати паролі за викраденою базою стає дорого
const options = {
  memoryCost: 19_456,
  timeCost: 2,
  parallelism: 1,
};

export const hashPassword = (password: string) => hash(password, options);

// Невідомій пошті теж порівнюємо пароль. Інакше швидка відповідь
// підказала б, що такого користувача немає
const unknownUser = hashPassword(crypto.randomUUID());

export async function checkPassword(
  passwordHash: string | null | undefined,
  password: string,
): Promise<boolean> {
  const matches = await verify(passwordHash ?? (await unknownUser), password);
  return matches && Boolean(passwordHash);
}
