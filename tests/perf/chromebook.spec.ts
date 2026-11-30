// Aproximación a un Chromebook modesto: CPU seis veces más lenta y 1366 × 768.
import { expect, test, type Page } from '@playwright/test';
import { GAME_IDS } from '../../src/games/loader';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { begin, openAllLessons } from '../helpers/play';

const CPU_SLOWDOWN = 6;
const START_MS = 5000;
const GAME_MS = 10_000;
const FRAME_MS = 34; // 30 imágenes por segundo
const KEY_MS = 200;

test.use({ viewport: { width: 1366, height: 768 } });

async function slowDown(page: Page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Emulation.setCPUThrottlingRate', { rate: CPU_SLOWDOWN });
}

const median = (values: number[]) => [...values].sort((a, b) => a - b)[values.length >> 1] ?? Infinity;

/** Duración de 90 imágenes seguidas. */
const frames = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<number[]>((resolve) => {
        const times: number[] = [];
        let last = 0;
        const step = (now: number) => {
          if (last > 0) times.push(now - last);
          last = now;
          if (times.length < 90) requestAnimationFrame(step);
          else resolve(times);
        };
        requestAnimationFrame(step);
      }),
  );

/** De pulsar cada tecla a ver dibujada la respuesta. */
const keyDelays = (page: Page, keys: string) =>
  page.evaluate(async (list) => {
    const zone = document.querySelector('[role=application]');
    const delays: number[] = [];
    for (const key of list) {
      const start = performance.now();
      const init = { key, code: `Key${key.toUpperCase()}`, bubbles: true, cancelable: true };
      zone?.dispatchEvent(new KeyboardEvent('keydown', init));
      await new Promise((done) => requestAnimationFrame(() => setTimeout(done)));
      delays.push(performance.now() - start);
      await new Promise((done) => setTimeout(done, 150));
    }
    return delays;
  }, keys);

test('el inicio se ve enseguida', async ({ page }) => {
  await slowDown(page);
  const start = Date.now();
  await page.goto('/');
  await expect(page.getByRole('heading', { level: 1, name: es['home.title'] })).toBeVisible();
  const elapsed = Date.now() - start;
  console.log(`inicio: ${elapsed} ms`);
  expect(elapsed).toBeLessThan(START_MS);
});

const SCENES: Record<string, string> = {
  demo: '/#/gameDemo',
  ...Object.fromEntries(GAME_IDS.map((game) => [game, `/#/game/${game}/home-05-words`])),
};

for (const [game, path] of Object.entries(SCENES)) {
  test(`${game} va fluido y responde a las teclas`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.goto('/');
    await openAllLessons(page);
    await slowDown(page);
    await page.goto(path);
    const start = Date.now();
    await begin(page);
    await expect(page.getByTestId('game-stage').locator('canvas')).toBeVisible({ timeout: 20_000 });
    const loaded = Date.now() - start;
    const still = median(await frames(page));
    const key = median(await keyDelays(page, game === 'demo' ? 'fffjjj' : 'lasala'));
    const playing = median(await frames(page));
    const shown = [still, playing].map((ms) => ms.toFixed(1)).join(' y ');
    console.log(`${game}: carga ${loaded} ms, imagen ${shown} ms, tecla ${key.toFixed(0)} ms`);
    expect(loaded).toBeLessThan(GAME_MS);
    expect(Math.max(still, playing)).toBeLessThan(FRAME_MS);
    expect(key).toBeLessThan(KEY_MS);
  });
}
