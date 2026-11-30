import { expect, test, type Page } from '@playwright/test';
import type { SettingsPatch } from '../../src/core/settings/model';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { begin, keysOf, of, openAllLessons, typeKeys } from '../helpers/play';

const CASES = [
  ['balloons', ['home-01-fj', 'home-05-words']],
  ['race', ['home-01-fj', 'home-05-words']],
  ['catch', ['home-01-fj', 'home-05-words']],
  ['magicWords', ['home-04-aene', 'home-05-words']],
] as const;

async function open(page: Page, settings: SettingsPatch = {}) {
  await page.addInitScript(
    (value) => localStorage.setItem('tecloland.settings', value),
    JSON.stringify({ locale: 'es', screenReaderMode: true, ...settings }),
  );
  await page.goto('/#/games');
}

async function startGame(page: Page, game: string, lesson: string) {
  await page.goto(`/#/game/${game}/${lesson}`);
  await begin(page);
  await expect(page.locator('[data-testid=game-stage] canvas')).toBeVisible({ timeout: 20_000 });
}

async function frame(page: Page) {
  return (await page.getByTestId('game-stage').screenshot()).toString('base64');
}

for (const [game, lessons] of CASES) {
  test(`${game} funciona con distintas lecciones`, async ({ page }) => {
    test.setTimeout(90_000);
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    await open(page);
    await openAllLessons(page);
    for (const lesson of lessons) {
      const keys = keysOf(lesson);
      await startGame(page, game, lesson);
      await typeKeys(page, keys.slice(0, 5));
      const status = `${es[`game.${game}.count`]} ${of(5, keys.length)}`;
      await expect(page.getByTestId('game-status')).toContainText(status);
      await typeKeys(page, ['g']); // un error no avanza
      await expect(page.getByTestId('lesson-feedback')).toHaveText(es['voice.feedback.miss-1']);
      await expect(page.getByTestId('game-count')).toHaveText(status);
      await typeKeys(page, keys.slice(5));
      await expect(page.getByRole('heading', { name: es[`game.${game}.result`] })).toBeFocused();
      await expect(page.getByTestId('voice-caption')).toContainText(es[`voice.games.${game}-done`]);
      await expect(page.locator('canvas')).toHaveCount(0);
    }
    expect(errors).toEqual([]);
  });

  test(`${game}: con poco movimiento está quieto y cambia al acertar`, async ({ page }) => {
    test.setTimeout(90_000);
    await open(page, { motion: 'reduced', noTimeLimits: false });
    const [lesson] = lessons;
    if (game === 'magicWords') await openAllLessons(page);
    await startGame(page, game, lesson);
    await page.waitForTimeout(800);
    const still = await frame(page);
    await page.waitForTimeout(600);
    expect(await frame(page)).toBe(still);
    await typeKeys(page, keysOf(lesson).slice(0, 3));
    await expect.poll(() => frame(page), { timeout: 20_000 }).not.toBe(still);
  });
}

test('al empezar una palabra se dice entera y luego sus letras', async ({ page }) => {
  await open(page);
  await openAllLessons(page);
  await page.goto('/#/lesson/home-05-words');
  await page.evaluate(() => {
    const said: string[] = [];
    Object.assign(window, { said });
    const caption = document.querySelector('[data-testid=voice-caption]');
    new MutationObserver(() => said.push(caption?.textContent ?? '')).observe(caption ?? document.body, {
      childList: true,
      subtree: true,
      characterData: true,
    });
  });
  await begin(page);
  await expect
    .poll(() => page.evaluate(() => (window as unknown as { said: string[] }).said), { timeout: 20_000 })
    .toEqual(expect.arrayContaining(['sal', es['voice.keys.s']]));
});

test('con tiempo, la letra de Lluvia mágica que se va vuelve sin contar error', async ({ page }) => {
  test.setTimeout(60_000);
  await open(page, { noTimeLimits: false });
  await startGame(page, 'catch', 'home-01-fj');
  await expect(page.getByTestId('lesson-feedback')).toHaveText(es['voice.games.catch-back'], {
    timeout: 40_000,
  });
  await typeKeys(page, keysOf('home-01-fj'));
  await expect(page.getByTestId('result-accuracy')).toHaveText('100 %');
});

test('sin lecciones terminadas, Palabras mágicas explica cuándo se abre', async ({ page }) => {
  await open(page);
  await expect(page.getByText(es['games.locked'])).toBeVisible();
  await page.goto('/#/game/magicWords/home-05-words');
  await expect(page.getByText(es['game.intro'])).toBeVisible();
});
