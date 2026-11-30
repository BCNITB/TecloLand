import { expect, test, type Page } from '@playwright/test';
import type { SettingsPatch } from '../../src/core/settings/model';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { begin, keysOf, typeKeys } from '../helpers/play';

const LESSON = 'home-01-fj';
const KEYS = keysOf(LESSON);

async function start(page: Page, settings: SettingsPatch = {}) {
  await page.addInitScript(
    (value) => {
      localStorage.setItem('tecloland.settings', value);
    },
    JSON.stringify({ locale: 'es', screenReaderMode: true, ...settings }),
  );
  await page.goto(`/#/game/race/${LESSON}`);
  await begin(page);
}

const canvas = (page: Page) => page.locator('[data-testid=game-stage] canvas');

const placeText = (place: number) =>
  es['game.race.place'].replace('{place}', String(place)).replace('{total}', '4');

test('sin fallos se gana: puesto narrado, podio y coche nuevo', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await start(page);
  await expect(canvas(page)).toBeVisible({ timeout: 20_000 });
  await typeKeys(page, KEYS.slice(0, 5));
  await expect(page.getByTestId('game-place')).toHaveText(/Vas en el puesto [1-4] de 4\./);
  await expect(page.getByTestId('game-status')).toContainText('Vas en el puesto');
  await typeKeys(page, KEYS.slice(5, -1));
  await expect(page.getByTestId('game-place')).toHaveText(placeText(1));
  await typeKeys(page, KEYS.slice(-1));
  await expect(page.getByTestId('race-podium')).toHaveText(es['voice.games.race-place-1']);
  await expect(page.getByTestId('voice-caption')).toContainText(es['voice.games.race-place-1']);
  // Tres estrellas: el segundo coche, y se puede elegir.
  await expect(page.getByText(es['car.new'])).toBeVisible();
  const striped = page.getByRole('radio', { name: es['car.stripes'] });
  await striped.check();
  await page.goto('/#/games');
  await expect(striped).toBeChecked();
  expect(errors).toEqual([]);
});

test('con muchos fallos también hay podio y celebración', async ({ page }) => {
  await start(page);
  for (const key of KEYS) await typeKeys(page, ['g', 'g', 'g', key]);
  await expect(page.getByRole('heading', { name: es['game.race.result'] })).toBeFocused();
  await expect(page.getByTestId('race-podium')).toHaveText(es['voice.games.race-place-3']);
});

test('la letra y la mascota están en el dibujo, y la pausa lo para', async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, { noTimeLimits: false });
  await expect(canvas(page)).toBeVisible({ timeout: 20_000 });
  const box = await page.getByTestId('lesson-target').locator('xpath=../..').boundingBox();
  expect(box?.width).toBeLessThanOrEqual(1);
  await typeKeys(page, KEYS.slice(0, 3));
  await page.keyboard.press('Escape');
  await page.waitForTimeout(500);
  const frame = async () => (await page.getByTestId('game-stage').screenshot()).toString('base64');
  const still = await frame();
  await page.waitForTimeout(600);
  expect(await frame()).toBe(still);
  await page.keyboard.press('Space');
  await expect.poll(frame, { timeout: 20_000 }).not.toBe(still);
});

test.describe('sin service worker', () => {
  test.use({ serviceWorkers: 'block' });

  test('si el dibujo no carga, hay carrera, puesto y podio igual', async ({ page }) => {
    await page.route(/assets\/race-.*\.js/, (route) => route.abort());
    await start(page);
    await expect(page.getByText(es['game.noDrawing'])).toBeVisible({ timeout: 20_000 });
    await typeKeys(page, KEYS);
    await expect(page.getByTestId('race-podium')).toBeVisible();
  });
});
