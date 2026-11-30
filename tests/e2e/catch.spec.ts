import { expect, test, type Page } from '@playwright/test';
import type { SettingsPatch } from '../../src/core/settings/model';
import ca from '../../src/i18n/ca.json' with { type: 'json' };
import es from '../../src/i18n/es.json' with { type: 'json' };
import eu from '../../src/i18n/eu.json' with { type: 'json' };
import gl from '../../src/i18n/gl.json' with { type: 'json' };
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
  await page.goto(`/#/game/catch/${LESSON}`);
  await begin(page);
}

const canvas = (page: Page) => page.locator('[data-testid=game-stage] canvas');

test('el lugar elegido se guarda', async ({ page }) => {
  await page.goto('/#/games');
  await page.getByRole('radio', { name: es['catch.theme.sea'] }).check();
  await page.reload();
  await expect(page.getByRole('radio', { name: es['catch.theme.sea'] })).toBeChecked();
});

for (const catchTheme of ['forest', 'space', 'sea'] as const) {
  for (const ageLevel of ['6-8', '9-12'] as const) {
    test(`${catchTheme}, ${ageLevel}: se juega entero y se cuenta que el ayudante crece`, async ({
      page,
    }) => {
      const errors: string[] = [];
      page.on('pageerror', (error) => errors.push(error.message));
      await start(page, { catchTheme, ageLevel, noTimeLimits: ageLevel === '6-8' });
      await expect(canvas(page)).toBeVisible({ timeout: 20_000 });
      // La letra y la mascota están en el dibujo.
      const box = await page.getByTestId('lesson-target').locator('xpath=../..').boundingBox();
      expect(box?.width).toBeLessThanOrEqual(1);
      await typeKeys(page, KEYS.slice(0, 9));
      await expect(page.getByTestId('game-status')).toContainText(es['game.catch.grown'], {
        timeout: 10_000,
      });
      await typeKeys(page, KEYS.slice(9));
      await expect(page.getByRole('heading', { name: es['game.catch.result'] })).toBeFocused();
      expect(errors).toEqual([]);
    });
  }
}

for (const [locale, texts] of Object.entries({ gl, ca, eu })) {
  test(`se juega entero en ${locale}`, async ({ page }) => {
    await page.addInitScript(
      (value) => {
        localStorage.setItem('tecloland.settings', value);
      },
      JSON.stringify({ schemaVersion: 2, locale, screenReaderMode: true }),
    );
    await page.goto(`/#/game/catch/${LESSON}`);
    await page.getByRole('button', { name: texts['lesson.start'] }).click();
    await expect(canvas(page)).toBeVisible({ timeout: 20_000 });
    await typeKeys(page, KEYS);
    await expect(page.getByRole('heading', { name: texts['game.catch.result'] })).toBeFocused();
  });
}

test.describe('sin service worker', () => {
  test.use({ serviceWorkers: 'block' });

  test('si el dibujo no carga, se juega con el texto', async ({ page }) => {
    await page.route(/assets\/catch-.*\.js/, (route) => route.abort());
    await start(page);
    await expect(page.getByText(es['game.noDrawing'])).toBeVisible({ timeout: 20_000 });
    await typeKeys(page, KEYS);
    await expect(page.getByRole('heading', { name: es['game.catch.result'] })).toBeVisible();
  });
});
