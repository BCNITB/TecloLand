import { expect, type Page } from '@playwright/test';
import { ROUTES, routeHref } from '../../src/core/router/router';
import type { SettingsPatch } from '../../src/core/settings/model';
import { LOCALES } from '../../src/i18n/locale';
import { begin } from './play';

const visit = (hash: string) => async (page: Page) => {
  await page.goto(`/${hash}`);
  await expect(page.locator('main h1')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
};

/** Todas las pantallas por su ruta. */
export const SCREENS: Record<string, (page: Page) => Promise<void>> = Object.fromEntries(
  ROUTES.map((route) => [route, visit(routeHref(route))]),
);

/** Las pantallas, más una lección y un juego en marcha. */
export const VIEWS: typeof SCREENS = {
  ...SCREENS,
  'lección en marcha': async (page) => {
    await visit(routeHref('lesson', 'home-01-fj'))(page);
    await begin(page);
  },
  'juego en marcha': async (page) => {
    await visit(routeHref('game', 'balloons/home-01-fj'))(page);
    await begin(page);
    await expect(page.getByTestId('game-stage').locator('canvas')).toBeVisible({ timeout: 20_000 });
  },
};

export async function useSettings(page: Page, settings: SettingsPatch) {
  await page.addInitScript(
    (value) => {
      localStorage.setItem('tecloland.settings', value);
    },
    JSON.stringify({ locale: 'es', voiceNotices: LOCALES, ...settings }),
  );
}

/** Abre los plegables para comprobar también lo que esconden. */
export async function unfold(page: Page) {
  await page.evaluate(() => {
    for (const details of document.querySelectorAll('details')) details.open = true;
  });
}
