import { expect, test } from '@playwright/test';
import { GAME_IDS } from '../../src/games/loader';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { begin, keysOf, openAllLessons, typeKeys } from '../helpers/play';
import { SCREENS } from '../helpers/screens';

test('tras la primera visita, todo funciona sin conexión y no se pide nada fuera', async ({
  page,
  context,
  baseURL,
}) => {
  test.setTimeout(120_000);
  const external: string[] = [];
  const errors: string[] = [];
  context.on('request', (req) => {
    if (/^(http|ws)/.test(req.url()) && !req.url().startsWith(baseURL ?? '')) external.push(req.url());
  });
  page.on('pageerror', (error) => errors.push(error.message));

  await page.goto('/');
  await page.evaluate(async () => {
    await navigator.serviceWorker.ready;
  });
  await context.setOffline(true);

  // Cada pantalla se abre y se recarga desde la caché.
  for (const open of Object.values(SCREENS)) {
    await open(page);
    await page.reload();
    await expect(page.locator('main h1')).toBeVisible();
  }

  await openAllLessons(page);
  for (const game of GAME_IDS) {
    await page.goto(`/#/game/${game}/home-05-words`);
    await begin(page);
    await expect(page.getByTestId('game-stage').locator('canvas')).toBeVisible({ timeout: 20_000 });
    await typeKeys(page, keysOf('home-05-words'));
    await expect(page.getByRole('heading', { name: es[`game.${game}.result`] })).toBeVisible();
  }

  // La letra para la dislexia también está en la caché.
  await page.goto('/#/settings');
  await page.getByRole('radio', { name: es['settings.font.openDyslexic'] }).check();
  const fontLoaded = () =>
    page.evaluate(() =>
      [...document.fonts].some((f) => f.family.includes('OpenDyslexic') && f.status === 'loaded'),
    );
  await expect.poll(fontLoaded).toBe(true);
  expect(external).toEqual([]);
  expect(errors).toEqual([]);
});
