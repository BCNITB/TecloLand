import { expect, test, type Page } from '@playwright/test';
import lesson from '../../src/data/lessons/es/home-01-fj.json' with { type: 'json' };
import es from '../../src/i18n/es.json' with { type: 'json' };

const KEYS = lesson.exercises.flatMap(({ items, repeat }) =>
  Array.from({ length: repeat }, () => items).flat(),
);
const ZONE = es['lesson.zone'];

/** Lector de pantalla: la voz calla y lo que diría queda en el subtítulo. */
async function open(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('tecloland.settings', JSON.stringify({ locale: 'es', screenReaderMode: true }));
  });
  await page.goto('/#/lessons');
}

async function start(page: Page) {
  await page.getByRole('link', { name: es['lessons.open'] }).focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: es['lessons.home01.title'] })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('application', { name: ZONE })).toBeFocused();
}

test('la lección 1 se completa solo con teclado y abre la 2', async ({ page }) => {
  await open(page);
  await expect(page.getByText(`${es['lessons.locked']} ${es['lessons.home01.title']}`)).toBeVisible();
  await start(page);
  const caption = page.getByTestId('voice-caption');
  for (const key of KEYS) {
    const code = `Key${key.toUpperCase()}`;
    await expect(page.getByTestId('lesson-target')).toHaveText(key);
    // La explicación inicial se queda el tiempo de leerla.
    await expect(caption).toHaveText(es[key === 'f' ? 'voice.keys.f' : 'voice.keys.j'], { timeout: 15_000 });
    await expect(page.locator('[data-testid=keyboard] .target')).toHaveAttribute('data-code', code);
    await page.keyboard.press(key);
  }
  await expect(page.getByRole('heading', { name: es['lesson.result'] })).toBeFocused();
  await expect(caption).toContainText(`${es['voice.feedback.done']} ${es['voice.rewards.stars-3']}`);
  await expect(page.getByTestId('result-hits')).toHaveText(String(KEYS.length));
  await expect(page.getByTestId('result-accuracy')).toHaveText('100 %');

  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: es['lesson.nextLesson'] })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { level: 1, name: es['lessons.home02.title'] })).toBeFocused();
  await expect(page.getByRole('button', { name: es['lesson.start'] })).toBeVisible();

  await page.getByRole('link', { name: es['lesson.back'] }).click();
  await expect(page.getByText(es['lessons.completed'])).toBeVisible();
});

test('un error no avanza, anima y repite la tecla; Escape sale y se puede seguir', async ({ page }) => {
  await open(page);
  await start(page);
  await page.keyboard.press('f');
  await expect(page.getByTestId('lesson-feedback')).toHaveText(`✓ ${es['voice.feedback.hit-1']}`);
  await page.keyboard.press('g');
  await expect(page.getByTestId('lesson-feedback')).toHaveText(es['voice.feedback.miss-1']);
  await expect(page.getByTestId('voice-caption')).toHaveText(es['voice.keys.f']);
  await expect(page.locator('progress')).toHaveAttribute('value', '1');
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: es['lesson.resume'] })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('application', { name: ZONE })).toBeFocused();
  await expect(page.locator('progress')).toHaveAttribute('value', '1');
});

test('una lección cerrada o desconocida lleva de vuelta a la lista', async ({ page }) => {
  await page.goto('/#/lesson/home-02-dk');
  await expect(page.getByText(es['lesson.lockedIntro'])).toBeVisible();
  await page.goto('/#/lesson/nada');
  await expect(page.getByText(es['lesson.intro'])).toBeVisible();
  await page.getByRole('link', { name: es['lesson.back'] }).click();
  await expect(page.getByRole('heading', { level: 1, name: es['lessons.title'] })).toBeFocused();
});
