import { expect, test, type Page } from '@playwright/test';
import ca from '../../src/i18n/ca.json' with { type: 'json' };
import es from '../../src/i18n/es.json' with { type: 'json' };
import eu from '../../src/i18n/eu.json' with { type: 'json' };
import gl from '../../src/i18n/gl.json' with { type: 'json' };
import { keysOf, typeKeys } from '../helpers/play';
import { useSettings } from '../helpers/screens';
import { ALL_LOCALES, fakeSpeech } from '../helpers/speech';

// Con voz en los 4 idiomas no sale el aviso de que falta.
test.beforeEach(({ page }) => fakeSpeech(page, ALL_LOCALES));

const GAMES = ['balloons', 'race', 'catch', 'magicWords'] as const;
const WORDS = 'oso gato';
const NAMES = { es: 'Castellano', gl: 'Galego', ca: 'Català', eu: 'Euskara' } as const;

// Como la primera vez: sin el idioma que pone la configuración de las pruebas.
test.use({ storageState: { cookies: [], origins: [] } });

/** Cada pantalla, en su idioma y sin claves ni variables a la vista. */
async function check(page: Page, locale: string, title: string) {
  await expect(page.getByRole('heading', { level: 1, name: title })).toBeVisible();
  await expect(page.locator('html')).toHaveAttribute('lang', locale);
  const text = await page.locator('body').innerText();
  expect(text).not.toMatch(/\{\w+\}|\b(games|game|settings|profile|lesson|lessons|reward)\.\w+/);
}

for (const [locale, texts] of Object.entries({ es, gl, ca, eu })) {
  test(`recorrido completo en ${locale}`, async ({ page }) => {
    test.setTimeout(150_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await page.addInitScript(
      (text) =>
        localStorage.setItem('tecloland.lessons', JSON.stringify([{ id: 'custom-mix', name: 'Mix', text }])),
      WORDS,
    );
    const menu = (key: 'lessons.title' | 'games.title' | 'settings.title' | 'profile.title') =>
      page.getByRole('navigation').getByRole('link', { name: texts[key], exact: true }).click();

    // Inicio y perfil, con su idioma.
    await page.goto('/#/profile');
    await page.getByRole('button', { name: es['profile.new'] }).click();
    await page.getByLabel(es['profile.alias']).fill('Ana');
    await page.getByRole('radio', { name: NAMES[locale as keyof typeof NAMES] }).check();
    await page.getByRole('button', { name: es['profile.save'] }).click();
    await expect(page.getByTestId('profile-status')).toHaveText(`${texts['profile.created']} Ana`);
    await check(page, locale, texts['profile.title']);

    // Ajustes: sin voz y con el lugar de Lluvia mágica, que también se elige aquí.
    await menu('settings.title');
    await check(page, locale, texts['settings.title']);
    await page.getByLabel(texts['settings.screenReaderMode']).check();
    await page.getByRole('radio', { name: texts['catch.theme.space'] }).check();

    // Una lección.
    await menu('lessons.title');
    await check(page, locale, texts['lessons.title']);
    await page.getByRole('link', { name: texts['lessons.open'], exact: true }).first().click();
    await page.getByRole('button', { name: texts['lesson.start'], exact: true }).click();
    await typeKeys(page, keysOf('home-01-fj'));
    await expect(page.getByRole('heading', { name: texts['lesson.result'] })).toBeVisible();
    await expect(page.getByTestId('reward-stars')).toHaveText('3');

    // Los cuatro juegos, desde su menú.
    let stars = 3;
    for (const game of GAMES) {
      await menu('games.title');
      await check(page, locale, texts['games.title']);
      await page.getByLabel(texts['games.lesson']).selectOption('custom-mix');
      const card = page.getByRole('region', { name: texts[`games.${game}`], exact: true });
      await expect(card.getByTestId(`preview-${game}`)).toBeVisible();
      await expect(card.getByText(texts['games.new'])).toBeVisible();
      await card.getByRole('link', { name: texts['games.play'], exact: true }).click();
      await page.getByRole('button', { name: texts['lesson.start'], exact: true }).click();
      await expect(page.getByTestId('game-stage').locator('canvas')).toBeVisible({ timeout: 20_000 });
      await typeKeys(page, [...WORDS]);
      await expect(page.getByRole('heading', { name: texts[`game.${game}.result`] })).toBeFocused();
      stars += 3;
      await page.getByRole('link', { name: texts['game.back'] }).click();
      await expect(page.getByTestId('games-stars')).toHaveText(String(stars));
      await expect(page.getByTestId(`record-${game}`)).toContainText(
        texts['games.best.other'].replace('{count}', '3'),
      );
    }

    // Los ajustes del menú son los mismos que los de Ajustes.
    await page.getByText(texts['games.settings'], { exact: true }).click();
    await page.getByRole('radio', { name: texts['settings.objectScale.1.5'] }).check();
    await page.getByRole('link', { name: texts['games.allSettings'] }).click();
    const sizes = page.getByRole('group', { name: texts['settings.objectScale'] });
    await expect(sizes.getByRole('radio', { name: texts['settings.objectScale.1.5'] })).toBeChecked();
    await expect(page.getByRole('radio', { name: texts['catch.theme.space'] })).toBeChecked();

    // Premios, también después de volver a abrir.
    await menu('profile.title');
    await check(page, locale, texts['profile.title']);
    await expect(page.getByTestId('profile-stars')).toHaveText(String(stars));
    await page.reload();
    await menu('games.title');
    await expect(page.getByTestId('record-race')).toContainText(
      texts['games.plays.one'].replace('{count}', '1'),
    );
    expect(errors).toEqual([]);
  });
}

test('la vista previa acaba antes de 5 s, se repite con el foco y calla con poco movimiento', async ({
  page,
}) => {
  const running = () =>
    page
      .getByTestId('preview-balloons')
      .evaluate(
        (box) => box.getAnimations({ subtree: true }).filter((one) => one.playState === 'running').length,
      );
  await useSettings(page, { motion: 'system' });
  await page.goto('/#/games');
  await expect.poll(running).toBeGreaterThan(0);
  const ends = await page.evaluate(() =>
    document.getAnimations().map((one) => Number(one.effect?.getComputedTiming().endTime ?? 0)),
  );
  expect(Math.max(...ends)).toBeLessThan(5000);
  await expect.poll(running, { timeout: 8000 }).toBe(0);
  await page.getByRole('link', { name: es['games.play'] }).first().focus();
  await expect.poll(running).toBeGreaterThan(0);

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.getByTestId('preview-balloons')).toBeVisible();
  expect(await running()).toBe(0);
});
