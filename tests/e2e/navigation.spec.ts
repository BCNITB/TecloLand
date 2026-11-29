import { expect, test } from '@playwright/test';
import es from '../../src/i18n/es.json' with { type: 'json' };

test('se recorre el menú solo con teclado y el foco va al título', async ({ page }) => {
  await page.goto('/');
  await expect(page.locator('main h1')).toBeVisible();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: es['app.skip'] })).toBeFocused();
  for (const key of ['home.title', 'lessons.title', 'games.title'] as const) {
    await page.keyboard.press('Tab');
    await expect(page.getByRole('link', { name: es[key] })).toBeFocused();
  }
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: es['games.title'] })).toBeFocused();
  await expect(page).toHaveTitle(/^Juegos/);
  await expect(page.getByRole('link', { name: es['games.title'] })).toHaveAttribute('aria-current', 'page');
});

test('el enlace de salto lleva al contenido sin cambiar de pantalla', async ({ page }) => {
  await page.goto('/#/profile');
  await expect(page.locator('main h1')).toBeVisible();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: es['profile.title'] })).toBeFocused();
  expect(page.url()).toContain('#/profile');
});

test('funciona sin conexión y no pide nada fuera', async ({ page, context, baseURL }) => {
  const external: string[] = [];
  context.on('request', (req) => {
    if (!req.url().startsWith(baseURL ?? '')) external.push(req.url());
  });
  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);
  await page.reload();
  await expect(page.getByRole('heading', { level: 1, name: es['home.title'] })).toBeVisible();
  expect(external).toEqual([]);
});
