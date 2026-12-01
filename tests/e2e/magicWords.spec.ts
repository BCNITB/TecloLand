import { expect, test, type Page } from '@playwright/test';
import type { SettingsPatch } from '../../src/core/settings/model';
import ca from '../../src/i18n/ca.json' with { type: 'json' };
import es from '../../src/i18n/es.json' with { type: 'json' };
import eu from '../../src/i18n/eu.json' with { type: 'json' };
import gl from '../../src/i18n/gl.json' with { type: 'json' };
import { begin, typeKeys } from '../helpers/play';
import { savedText } from '../helpers/saved';

const LESSON = 'custom-magic';
const LINES = ['oso', 'leon', 'fff', 'el gato come'];
const KEYS = LINES.flatMap((line) => [...line]);
/** Duendes: «leon» (sin tilde), «fff», «el» y «come». */
const SPELLS = 6;

async function prepare(page: Page, settings: SettingsPatch = {}) {
  await page.addInitScript(
    ([saved, lessons]) => {
      localStorage.setItem('tecloland.settings', saved);
      localStorage.setItem('tecloland.lessons', lessons);
    },
    [
      JSON.stringify({ schemaVersion: 2, locale: 'es', screenReaderMode: true, ...settings }),
      JSON.stringify([{ id: LESSON, name: 'Magia', text: LINES.join('\n') }]),
    ] as const,
  );
  await page.goto(`/#/game/magicWords/${LESSON}`);
}

const canvas = (page: Page) => page.locator('[data-testid=game-stage] canvas');

const made = (texts: typeof es, count: number) =>
  texts['game.magicWords.made'].replace('{made}', String(count)).replace('{total}', String(SPELLS));

for (const [locale, texts] of Object.entries({ es, gl, ca, eu })) {
  test(`en ${locale}: se construyen criaturas y pasan al álbum`, async ({ page }) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await prepare(page, { locale: locale as 'es', noTimeLimits: locale !== 'ca' });
    await page.getByRole('button', { name: texts['lesson.start'] }).click();
    await expect(canvas(page)).toBeVisible({ timeout: 20_000 });
    // La letra y la mascota están en el dibujo.
    const box = await page.getByTestId('lesson-target').locator('xpath=../..').boundingBox();
    expect(box?.width).toBeLessThanOrEqual(1);
    await expect(page.getByTestId('game-place')).toHaveText(made(texts, 0));
    await typeKeys(page, KEYS.slice(0, 3));
    await expect(page.getByTestId('game-place')).toHaveText(made(texts, 1));
    const born = texts['game.magicWords.born'].replace('{names}', texts['creature.bear']);
    await expect(page.getByTestId('game-status')).toContainText(born);
    await typeKeys(page, KEYS.slice(3));
    await expect(page.getByRole('heading', { name: texts['game.magicWords.result'] })).toBeFocused();
    await expect(page.getByText(texts['reward.creatures'])).toBeVisible();
    await page.goto('/#/profile');
    await expect(page.getByRole('heading', { name: texts['profile.album'] })).toBeVisible();
    await expect(page.getByText(texts['creature.cat'], { exact: true }).last()).toBeVisible();
    await expect(page.getByText(texts['creature.bear'], { exact: true }).last()).toBeVisible();
    // Lo conseguido sigue ahí al volver.
    const total = await page.getByTestId('profile-creatures').innerText();
    await expect.poll(() => savedText(page)).toContain('"creatures":["bear","cat"');
    await page.reload();
    await expect(page.getByTestId('profile-creatures')).toHaveText(total);
    expect(errors).toEqual([]);
  });
}

test('al terminar la palabra se dice otra vez', async ({ page }) => {
  await prepare(page);
  await begin(page);
  const said = await page.evaluateHandle(() => {
    const list: string[] = [];
    const caption = document.querySelector('[data-testid=voice-caption]');
    new MutationObserver(() => list.push(caption?.textContent ?? '')).observe(caption ?? document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
    return list;
  });
  await typeKeys(page, KEYS.slice(0, 3));
  await expect.poll(() => said.evaluate((list) => list.join('|')), { timeout: 20_000 }).toMatch(/oso.*leon/s);
});

test('al cambiar el tema a medias, el taller sigue donde estaba', async ({ page }) => {
  await prepare(page);
  await begin(page);
  await expect(canvas(page)).toBeVisible({ timeout: 20_000 });
  await typeKeys(page, KEYS.slice(0, 5));
  await page.evaluate(() => (document.documentElement.dataset.theme = 'highContrast'));
  await expect(canvas(page)).toHaveCount(1);
  await typeKeys(page, KEYS.slice(5));
  await expect(page.getByRole('heading', { name: es['game.magicWords.result'] })).toBeFocused();
});

test.describe('sin service worker', () => {
  test.use({ serviceWorkers: 'block' });

  test('si el dibujo no carga, se juega con el texto y hay criaturas', async ({ page }) => {
    await page.route(/assets\/magicWords-.*\.js/, (route) => route.abort());
    await prepare(page);
    await begin(page);
    await expect(page.getByText(es['game.noDrawing'])).toBeVisible({ timeout: 20_000 });
    await typeKeys(page, KEYS);
    await expect(page.getByRole('heading', { name: es['game.magicWords.result'] })).toBeVisible();
    await expect(page.getByText(es['reward.creatures'])).toBeVisible();
  });
});
