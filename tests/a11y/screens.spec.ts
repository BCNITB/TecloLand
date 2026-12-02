import AxeBuilder from '@axe-core/playwright';
import { expect, test, type Page } from '@playwright/test';
import { ROUTES, routeHref, type Route } from '../../src/core/router/router';
import type { SettingsPatch } from '../../src/core/settings/model';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { LOCALES } from '../../src/i18n/locale';
import { begin, keysOf, openAllLessons, typeKeys } from '../helpers/play';
import { fakeSpeech } from '../helpers/speech';

const VARIANTS: Record<string, SettingsPatch> = {
  claro: { theme: 'light' },
  oscuro: { theme: 'dark' },
  'alto contraste': { theme: 'highContrast' },
  'letra al 200 %': { theme: 'light', textScale: 2, font: 'openDyslexic' },
};

async function open(page: Page, route: Route, settings: SettingsPatch) {
  await page.addInitScript(
    (value) => {
      localStorage.setItem('tecloland.settings', value);
    },
    JSON.stringify({ locale: 'es', voiceNotices: LOCALES, ...settings }),
  );
  await page.goto(`/${routeHref(route)}`);
  await expect(page.locator('main h1')).toBeVisible();
  await page.evaluate(() => document.fonts.ready);
}

async function startLesson(page: Page, settings: SettingsPatch) {
  await open(page, 'lessons', settings);
  await page.getByRole('link', { name: es['lessons.open'] }).click();
  await page.getByRole('button', { name: es['lesson.start'] }).click();
  await expect(page.getByRole('application')).toBeFocused();
}

async function startGame(page: Page, settings: SettingsPatch) {
  await open(page, 'games', settings);
  await page.getByRole('link', { name: es['games.play'] }).first().click();
  await page.getByRole('button', { name: es['lesson.start'] }).click();
  await expect(page.locator('[data-testid=game-stage] canvas')).toBeVisible({ timeout: 20_000 });
}

async function expectNoViolations(page: Page, settings: SettingsPatch) {
  await expect(page.locator('html')).toHaveAttribute('data-theme', settings.theme ?? '');
  const enhanced = settings.theme === 'highContrast'; // 7:1
  const axe = new AxeBuilder({ page }).options({
    rules: { 'color-contrast-enhanced': { enabled: enhanced } },
  });
  expect((await axe.analyze()).violations).toEqual([]);
}

for (const [name, settings] of Object.entries(VARIANTS)) {
  for (const route of ROUTES) {
    test(`axe sin errores: ${route}, ${name}`, async ({ page }) => {
      await open(page, route, settings);
      await expectNoViolations(page, settings);
    });
  }

  test(`axe sin errores: aviso de que falta la voz, a 320 px, ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await fakeSpeech(page, []);
    await open(page, 'home', { ...settings, voiceNotices: [] });
    const dialog = page.getByRole('dialog', { name: es['voiceHelp.title'] });
    await expect(dialog).toBeVisible();
    await expectNoViolations(page, settings);
    expect(await dialog.evaluate((box) => box.scrollWidth - box.clientWidth)).toBeLessThanOrEqual(0);
    await dialog.getByRole('button', { name: es['voiceHelp.skip'] }).click();
    await expect(dialog).toBeHidden();
  });

  test(`axe sin errores: lección en marcha y terminada, ${name}`, async ({ page }) => {
    await startLesson(page, settings);
    await expectNoViolations(page, settings);
    for (const key of 'fffjjjfjfjfjfjffjjffjj') await page.keyboard.press(key);
    await expect(page.getByRole('heading', { name: es['lesson.result'] })).toBeVisible();
    await expectNoViolations(page, settings);
  });

  test(`axe sin errores: Globos en marcha y terminado, ${name}`, async ({ page }) => {
    await startGame(page, settings);
    await expectNoViolations(page, settings);
    for (const key of 'fffjjjfjfjfjfjffjjffjj') await page.keyboard.press(key);
    await expect(page.getByRole('heading', { name: es['game.balloons.result'] })).toBeVisible();
    await expectNoViolations(page, settings);
  });

  test(`axe sin errores: los otros juegos y su lista, ${name}`, async ({ page }) => {
    test.setTimeout(120_000);
    await open(page, 'games', settings);
    await openAllLessons(page);
    await page.goto(`/${routeHref('games')}`);
    await expectNoViolations(page, settings);
    for (const game of ['race', 'catch', 'magicWords'] as const) {
      await page.goto(`/${routeHref('game', `${game}/home-05-words`)}`);
      await begin(page);
      await expect(page.locator('[data-testid=game-stage] canvas')).toBeVisible({ timeout: 20_000 });
      await expectNoViolations(page, settings);
      await typeKeys(page, keysOf('home-05-words'));
      await expect(page.getByRole('heading', { name: es[`game.${game}.result`] })).toBeVisible();
      await expectNoViolations(page, settings);
    }
  });

  test(`axe sin errores: perfil con datos, formulario y borrado, ${name}`, async ({ page }) => {
    await startLesson(page, settings);
    for (const key of 'fffjjjfjfjfjfjffjjffjj') await page.keyboard.press(key);
    await expect(page.getByRole('heading', { name: es['lesson.result'] })).toBeVisible();
    await page.goto(`/${routeHref('profile')}`);
    await expect(page.getByTestId('profile-stars')).toBeVisible();
    await expectNoViolations(page, settings);
    await page.getByRole('button', { name: es['profile.edit'] }).click();
    await expect(page.getByLabel(es['profile.alias'])).toBeFocused();
    await expectNoViolations(page, settings);
    await page.goto(`/${routeHref('adults')}`);
    await expect(page.getByRole('button', { name: es['adults.delete.one'] })).toBeVisible();
    await expectNoViolations(page, settings);
    await page.getByRole('button', { name: es['adults.delete.one'] }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoViolations(page, settings);
  });

  test(`axe sin errores: lecciones abiertas, lección propia y su diálogo, ${name}`, async ({ page }) => {
    await open(page, 'lessons', settings);
    await page.getByLabel(es['custom.file']).setInputFiles('tests/fixtures/animales.txt');
    await expect(page.getByRole('button', { name: es['custom.remove'] })).toBeVisible();
    const closed = page.locator('details:not([open]) > summary');
    while ((await closed.count()) > 0) await closed.first().click();
    await expectNoViolations(page, settings);
    await page.getByRole('button', { name: es['custom.remove'] }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoViolations(page, settings);
  });

  test(`axe sin errores: diálogo, ${name}`, async ({ page }) => {
    await open(page, 'settings', settings);
    await page.getByRole('button', { name: es['settings.reset'] }).click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await expectNoViolations(page, settings);
  });
}

for (const route of ROUTES) {
  test(`al 200 % en pantalla estrecha no hay desplazamiento horizontal: ${route}`, async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 640 });
    await open(page, route, { textScale: 2, font: 'openDyslexic' });
    const overflow = await page.evaluate(
      () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
    );
    expect(overflow).toBeLessThanOrEqual(0);
  });
}

test('al 200 % en pantalla estrecha no hay desplazamiento horizontal: lección en marcha', async ({
  page,
}) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await startLesson(page, { textScale: 2, font: 'openDyslexic' });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('al 200 % en pantalla estrecha no hay desplazamiento horizontal: Globos', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 640 });
  await startGame(page, { textScale: 2, font: 'openDyslexic' });
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(0);
});

test('los controles de ajustes miden al menos 44 px', async ({ page }) => {
  await open(page, 'settings', {});
  const targets = await page.locator('main :is(label:has(input), button:visible, input[type=range])').all();
  expect(targets.length).toBeGreaterThan(10);
  for (const target of targets) {
    const box = await target.boundingBox();
    expect(Math.min(box?.width ?? 0, box?.height ?? 0)).toBeGreaterThanOrEqual(44);
  }
});

for (const locale of ['gl', 'ca', 'eu'] as const) {
  for (const [name, settings] of Object.entries(VARIANTS)) {
    test(`idioma ${locale} (${name})`, async ({ page }) => {
      const own: SettingsPatch = { ...settings, locale };
      for (const route of ['home', 'settings', 'profile'] as const) {
        await open(page, route, own);
        await expect(page.locator('html')).toHaveAttribute('lang', locale);
        if (route === 'profile') await page.locator('main button').first().click(); // perfil nuevo
        await expect(page.getByRole('radio', { name: 'Euskara' })).toBeVisible();
        await expectNoViolations(page, own);
      }
    });
  }
}
