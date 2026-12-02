import { expect, test, type Page } from '@playwright/test';
import lesson from '../../src/data/lessons/es/home-01-fj.json' with { type: 'json' };
import type { SettingsPatch } from '../../src/core/settings/model';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { colorDistance, expectChange, frame, stillFrame } from '../helpers/image';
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

/** Un trozo del borde izquierdo del aro, sin adornos detrás. */
async function ringEdge(page: Page) {
  await stillFrame(page, 1000);
  const box = await page.getByTestId('game-stage').boundingBox();
  if (!box) throw new Error('falta el dibujo');
  const clip = { x: box.x + box.width * 0.07, y: box.y + box.height * 0.46, width: 4, height: 6 };
  return (await page.screenshot({ clip })).toString('base64');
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

test('al segundo error seguido, la voz da una pista del dedo', async ({ page }) => {
  await start(page);
  const feedback = page.getByTestId('lesson-feedback');
  await page.keyboard.press('g');
  await page.keyboard.press('g');
  await expect(feedback).toHaveText(es['voice.hints.left-index']);
  await page.keyboard.press(KEYS[0] ?? '');
  await expect(feedback).toContainText('✓');
});

test('la letra y la mascota están en el dibujo; fuera, solo el texto para lectores de pantalla', async ({
  page,
}) => {
  await start(page);
  const target = page.getByTestId('lesson-target');
  await expect(target).toHaveText(KEYS[0] ?? '');
  const box = await target.locator('xpath=../..').boundingBox();
  expect(box?.width).toBeLessThanOrEqual(1);
  await expect(page.getByTestId('lesson-feedback').locator('xpath=..').locator('svg')).toHaveCount(0);
});

test('el tamaño de los objetos y la dificultad se eligen en Ajustes y cambian el dibujo', async ({
  page,
}) => {
  test.setTimeout(60_000);
  await start(page, { motion: 'reduced' });
  await page.waitForTimeout(800);
  const normal = await frame(page);
  for (const label of [es['settings.objectScale.1.5'], es['settings.ageLevel.9-12']]) {
    await page.goto('/#/settings');

    await page.getByRole('radio', { name: label, exact: true }).last().check();
  }
  await page.goto('/#/game/balloons/home-01-fj');
  await page.getByRole('button', { name: es['lesson.start'] }).click();
  await expect(page.locator('[data-testid=game-stage] canvas')).toBeVisible({ timeout: 20_000 });
  await page.waitForTimeout(800);
  expect(await frame(page)).not.toBe(normal);
});

test('Escape para el movimiento', async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, { noTimeLimits: false });
  const moving = await frame(page);
  await expect.poll(() => frame(page), { timeout: 20_000 }).not.toBe(moving);
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('voice-caption')).toContainText(es['voice.ui.paused']);
  await expect(page.getByRole('application')).toBeFocused();
  await page.waitForTimeout(300);
  const still = await frame(page);
  await page.waitForTimeout(600);
  expect(await frame(page)).toBe(still);
});

test('en pausa no se escribe; Espacio sigue y el segundo Escape sale', async ({ page }) => {
  await start(page);
  const count = page.getByTestId('game-count');
  const none = `${es['game.balloons.count']} ${of(0, KEYS.length)}`;
  await page.keyboard.press('Escape');
  await page.keyboard.press(KEYS[0] ?? '');
  await expect(count).toHaveText(none);
  await page.keyboard.press('Space');
  await page.keyboard.press(KEYS[0] ?? '');
  await expect(count).toHaveText(`${es['game.balloons.count']} ${of(1, KEYS.length)}`);

  await page.keyboard.press('Escape');
  await page.keyboard.press('Escape');
  const resume = page.getByRole('button', { name: es['lesson.resume'] });
  await expect(resume).toBeFocused();
  await page.keyboard.press('Enter');
  await page.keyboard.press(KEYS[1] ?? '');
  await expect(count).toHaveText(`${es['game.balloons.count']} ${of(2, KEYS.length)}`);

  await page.getByRole('button', { name: es['game.pause'], exact: true }).click();
  await expect(resume).toBeFocused();
  await expect(page.getByTestId('lesson-feedback')).toHaveText(es['voice.ui.paused']);
});

test('el dibujo no se rehace al acabar la explicación ni con las pausas', async ({ page }) => {
  await start(page);
  await page.waitForTimeout(800);
  await page
    .getByTestId('game-stage')
    .locator('canvas')
    .evaluate((canvas) => (canvas.id = 'first'));
  await page.keyboard.press(KEYS[0] ?? '');
  await page.keyboard.press('Escape');
  await expect(page.getByTestId('lesson-feedback')).toHaveText(es['voice.ui.paused']);
  await page.keyboard.press('Enter');
  await page.keyboard.press(KEYS[1] ?? '');
  await page.waitForTimeout(4000); // más que la explicación escrita
  await expect(page.locator('#first')).toBeVisible();
});

test('el aro del globo que toca se quita en los ajustes', async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, { motion: 'reduced', theme: 'light' });
  const ringed = await ringEdge(page);
  await page.goto('/#/settings');
  await page.getByRole('switch', { name: es['settings.targetRing'] }).uncheck();
  await page.goto('/#/game/balloons/home-01-fj');
  await page.getByRole('button', { name: es['lesson.start'] }).click();
  await expect(page.getByTestId('game-stage').locator('canvas')).toBeVisible({ timeout: 20_000 });
  expect(await colorDistance(page, ringed, await ringEdge(page))).toBeGreaterThan(100);
});

test('el teclado y las manos solo salen en los juegos si se piden', async ({ page }) => {
  await start(page);
  await expect(page.getByTestId('keyboard')).toHaveCount(0);
  await expect(page.getByTestId('finger-hint')).toHaveCount(0);
  await page.goto('/#/settings');
  await page.getByRole('switch', { name: es['settings.gameKeyboardHelp'] }).check();
  await page.goto('/#/game/balloons/home-01-fj');
  await page.getByRole('button', { name: es['lesson.start'] }).click();
  await expect(page.getByTestId('keyboard')).toBeVisible();
  await expect(page.getByTestId('finger-hint')).toBeVisible();
});

test('la escena de prueba dibuja, responde y empieza de nuevo sin guardar nada', async ({ page }) => {
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await page.goto('/#/settings');
  await page.getByRole('link', { name: es['settings.gameDemo'] }).click();
  await page.getByRole('button', { name: es['lesson.start'] }).click();
  await expect(page.getByTestId('game-stage').locator('canvas')).toBeVisible({ timeout: 20_000 });
  await expect(page.getByTestId('demo-stats')).not.toBeEmpty();
  await page.keyboard.press('g');
  for (const key of KEYS) await page.keyboard.press(key);
  await expect(page.getByRole('button', { name: es['lesson.start'] })).toBeFocused();
  await page.goto('/#/profile');
  await expect(page.getByTestId('profile-stars')).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const theme of ['light', 'dark', 'highContrast'] as const) {
  test(`la escena de prueba está quieta con poco movimiento: ${theme}`, async ({ page }) => {
    test.setTimeout(90_000);
    await page.addInitScript(
      (value) => localStorage.setItem('tecloland.settings', value),
      JSON.stringify({ locale: 'es', screenReaderMode: true, motion: 'reduced', theme }),
    );
    await page.goto('/#/gameDemo');
    await page.getByRole('button', { name: es['lesson.start'] }).click();
    await expect(page.getByTestId('demo-stats')).not.toBeEmpty({ timeout: 20_000 });
    const still = await stillFrame(page, 7000); // más que entre dos guiños
    await page.keyboard.press('f');
    await expectChange(page, still);
  });
}

test('con poco movimiento los globos están quietos, también con tiempo', async ({ page }) => {
  test.setTimeout(60_000);
  await start(page, { motion: 'reduced', noTimeLimits: false });
  const still = await stillFrame(page, 1500);
  for (const key of ['f', 'f', 'f']) await page.keyboard.press(key);
  await expectChange(page, still);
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
