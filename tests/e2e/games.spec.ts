import { expect, test, type Page } from '@playwright/test';
import lesson from '../../src/data/lessons/home-01-fj.json' with { type: 'json' };
import type { SettingsPatch } from '../../src/core/settings/model';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { of } from '../helpers/play';

const KEYS = lesson.exercises.flatMap(({ items, repeat }) =>
  Array.from({ length: repeat }, () => items).flat(),
);

async function start(page: Page, settings: SettingsPatch = {}) {
  await page.addInitScript(
    (value) => localStorage.setItem('tecloland.settings', value),
    JSON.stringify({ locale: 'es', screenReaderMode: true, ...settings }),
  );
  await page.goto('/#/games');
  await page.getByRole('link', { name: es['games.play'] }).first().focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('application', { name: es['game.zone'] })).toBeFocused();
  await expect(page.locator('[data-testid=game-stage] canvas')).toBeVisible({ timeout: 20_000 });
}

/** Lo que se ve en el dibujo, para saber si se mueve. */
async function frame(page: Page) {
  return (await page.getByTestId('game-stage').screenshot()).toString('base64');
}

test('Globos se juega de principio a fin solo con teclado y sin salir a internet', async ({ page }) => {
  const errors: string[] = [];
  const outside: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('request', (request) => {
    if (!/^(http:\/\/localhost:4173\/|data:|blob:)/.test(request.url())) outside.push(request.url());
  });
  await start(page);
  for (const [index, key] of KEYS.entries()) {
    await expect(page.getByTestId('lesson-target')).toHaveText(key);
    await page.keyboard.press(key);
    if (index === 4) {
      await expect(page.getByTestId('game-status')).toHaveText(
        `${es['game.balloons.count']} ${of(5, KEYS.length)}`,
      );
    }
  }
  await expect(page.getByRole('heading', { name: es['game.balloons.result'] })).toBeFocused();
  await expect(page.getByTestId('voice-caption')).toContainText(es['voice.games.balloons-done']);
  await expect(page.locator('canvas')).toHaveCount(0);

  await page.getByRole('button', { name: es['game.repeat'] }).click();
  await expect(page.getByRole('button', { name: es['lesson.start'] })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('game-stage').locator('canvas')).toHaveCount(1);
  // Jugar no da por hecha la lección.
  await page.goto('/#/lessons');
  await expect(page.getByText(es['lessons.next'])).toBeVisible();
  await expect(page.getByText(es['lessons.completed'], { exact: true })).toHaveCount(0);
  expect(errors).toEqual([]);
  expect(outside).toEqual([]);
});

test('un error no avanza ni quita globos', async ({ page }) => {
  await start(page);
  await page.keyboard.press('g');
  await expect(page.getByTestId('lesson-feedback')).toHaveText(es['voice.feedback.miss-1']);
  await expect(page.getByTestId('game-count')).toHaveText(
    `${es['game.balloons.count']} ${of(0, KEYS.length)}`,
  );
});

test('Escape para el movimiento', async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, { noTimeLimits: false });
  const moving = await frame(page);
  await expect.poll(() => frame(page), { timeout: 20_000 }).not.toBe(moving);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: es['lesson.resume'] })).toBeFocused();
  await page.waitForTimeout(300);
  const still = await frame(page);
  await page.waitForTimeout(600);
  expect(await frame(page)).toBe(still);
});

test('con poco movimiento los globos están quietos, también con tiempo', async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, { motion: 'reduced', noTimeLimits: false });
  await page.waitForTimeout(800);
  const still = await frame(page);
  await page.waitForTimeout(600);
  expect(await frame(page)).toBe(still);
  for (const key of ['f', 'f', 'f']) await page.keyboard.press(key);
  await expect.poll(() => frame(page), { timeout: 20_000 }).not.toBe(still);
});

test('con tiempo, el globo que se va vuelve y no cuenta como error', async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, { noTimeLimits: false });
  await expect(page.getByTestId('lesson-feedback')).toHaveText(es['voice.games.balloons-back'], {
    timeout: 40_000,
  });
  for (const key of KEYS) await page.keyboard.press(key);
  await expect(page.getByTestId('result-accuracy')).toHaveText('100 %');
});

test.describe('sin service worker', () => {
  test.use({ serviceWorkers: 'block' });

  test('si el dibujo no carga se puede jugar igual', async ({ page }) => {
    await page.route(/assets\/balloons-.*\.js/, (route) => route.abort());
    await page.goto('/#/game/balloons/home-01-fj');
    await page.getByRole('button', { name: es['lesson.start'] }).click();
    await expect(page.getByText(es['game.noDrawing'])).toBeVisible({ timeout: 20_000 });
    for (const key of KEYS) await page.keyboard.press(key);
    await expect(page.getByRole('heading', { name: es['game.balloons.result'] })).toBeVisible();
  });
});

test('un juego cerrado o desconocido lleva de vuelta a la lista', async ({ page }) => {
  for (const path of ['balloons/home-02-dk', 'nada/home-01-fj', 'balloons']) {
    await page.goto(`/#/game/${path}`);
    await expect(page.getByText(es['game.intro'])).toBeVisible();
  }
  await page.getByRole('link', { name: es['game.back'] }).click();
  await expect(page.getByRole('heading', { level: 1, name: es['games.title'] })).toBeFocused();
});
