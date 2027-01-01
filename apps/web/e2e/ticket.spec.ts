import { expect, test } from '@playwright/test';

test('студент реєструється, створює заявку й бачить її в списку', async ({
  page,
}) => {
  // Унікальні дані: сценарій можна повторювати на тій самій базі
  const id = Date.now();
  const title = `Не друкує принтер ${id}`;
  const password = 'пароль-для-тесту';

  // Next.js тримає попередню сторінку прихованою, щоб «Назад» був миттєвим.
  // Тому шукаємо поле лише серед видимих
  const field = (label: string) =>
    page.getByLabel(label).filter({ visible: true });

  // Без входу потрапляємо на сторінку входу
  await page.goto('/tickets');
  await expect(page).toHaveURL(/\/login/);

  await page.getByRole('link', { name: 'Зареєструватися' }).click();
  await field('Ім’я').fill('Олена');
  await field('Пошта').fill(`olena-${id}@example.com`);
  await field('Пароль').fill(password);
  await page.getByRole('button', { name: 'Зареєструватися' }).click();
  await expect(page.getByText('Олена, студент')).toBeVisible();

  await page.getByRole('link', { name: 'Нова заявка' }).click();
  // Порожню назву форма не приймає
  await page.getByRole('button', { name: 'Створити заявку' }).click();
  await expect(page.getByText('Вкажіть назву')).toBeVisible();

  await field('Назва').fill(title);
  await page.getByRole('button', { name: 'Створити заявку' }).click();
  await expect(page.getByRole('heading', { name: title })).toBeVisible();

  await page.getByRole('link', { name: 'До списку заявок' }).click();
  await expect(page.getByRole('link', { name: title })).toBeVisible();
});
