import { expect, test, type Page } from '@playwright/test';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { LESSONS } from '../helpers/lessons';
import { begin, keysOf, typeKeys } from '../helpers/play';

const FIXTURE = 'tests/fixtures/animales.txt';

async function readerMode(page: Page) {
  await page.addInitScript(() => {
    localStorage.setItem('tecloland.settings', JSON.stringify({ locale: 'es', screenReaderMode: true }));
  });
}

async function addFixture(page: Page) {
  await page.goto('/#/lessons');
  await page.getByLabel(es['custom.file']).setInputFiles(FIXTURE);
  await expect(page.getByTestId('custom-status')).toContainText(`${es['custom.added']} Animales.`);
}

test('la ruta entera se completa en orden y se celebra el final', async ({ page }) => {
  test.setTimeout(300_000);
  const errors: string[] = [];
  page.on('pageerror', (error) => errors.push(error.message));
  await readerMode(page);
  for (const [index, { id }] of LESSONS.entries()) {
    await page.goto(`/#/lesson/${id}`);
    await begin(page);
    await typeKeys(page, keysOf(id));
    await expect(page.getByRole('heading', { name: es['lesson.result'] })).toBeFocused();
    await expect(page.getByTestId('result-accuracy')).toHaveText('100 %');
    const last = index === LESSONS.length - 1;
    await expect(page.getByText(es['lesson.allDone'])).toHaveCount(last ? 1 : 0);
    await expect(page.getByRole('link', { name: es['lesson.nextLesson'] })).toHaveCount(last ? 0 : 1);
  }
  await expect(page.getByTestId('voice-caption')).toContainText(es['voice.feedback.all-done']);
  await page.goto('/#/games');
  await page.getByLabel(es['games.lesson']).selectOption({ label: es['lessons.home01.title'] });
  await expect(page.getByText(es['games.otherLesson'])).toBeVisible();
  await page.goto('/#/profile');
  await expect(page.locator('main')).toContainText(es['profile.allStickers']);
  expect(errors).toEqual([]);
});

test('la primera vez, Teclo da la bienvenida y se puede escuchar', async ({ page }) => {
  await readerMode(page);
  await page.goto('/');
  await expect(page.locator('main')).toContainText(es['voice.ui.welcome']);
  await page.getByRole('button', { name: es['home.listen'] }).click();
  await expect(page.getByTestId('voice-caption')).toHaveText(es['voice.ui.welcome']);
});

test('Teclo es el dibujo de quien no elige y se puede cambiar', async ({ page }) => {
  await page.goto('/#/profile');
  await page.getByRole('button', { name: es['profile.new'] }).click();
  await expect(page.getByRole('radio', { name: es['avatar.teclo'] })).toBeChecked();
  await page.getByRole('radio', { name: es['avatar.robot'] }).check();
  await page.getByRole('button', { name: es['profile.save'] }).click();
  await expect(page.getByTestId('profile-status')).toContainText(es['profile.created']); // ya guardado
  await page.reload();
  await page.goto('/#/');
  await expect(page.locator('main')).toContainText(es['avatar.robot']);
});

test('una lección propia se carga, se termina, sirve para jugar y se quita', async ({ page }) => {
  await readerMode(page);
  await addFixture(page);
  await expect(page.getByTestId('custom-status')).toContainText(`${es['custom.skipped']} 1.`);
  await page.reload();
  await page.locator('section').getByRole('link', { name: es['lessons.open'] }).click();
  await expect(page.getByRole('heading', { level: 1, name: 'Animales' })).toBeFocused();
  await begin(page);
  await typeKeys(page, [...'ñpiñabúhoel pez nada']);
  await expect(page.getByRole('heading', { name: es['lesson.result'] })).toBeFocused();
  // La ruta no avanza.
  await page.goto('/#/lessons');
  await expect(page.getByRole('link', { name: es['lessons.open'] }).first()).toBeVisible();
  await expect(page.getByText(es['lessons.completed'], { exact: true })).toHaveCount(0);

  await page.goto('/#/games');
  await page.getByLabel(es['games.lesson']).selectOption({ label: 'Animales' });
  await page.getByRole('link', { name: es['games.play'] }).last().click();
  await expect(page.getByRole('heading', { level: 1, name: /Animales/ })).toBeFocused();

  await page.goto('/#/lessons');
  await page.getByRole('button', { name: es['custom.remove'] }).click();
  await page.getByRole('dialog').getByRole('button', { name: es['custom.remove.confirm'] }).click();
  await expect(page.getByTestId('custom-status')).toContainText(es['custom.removed']);
  await expect(page.getByLabel(es['custom.file'])).toBeFocused();
  await expect(page.getByRole('button', { name: es['custom.remove'] })).toHaveCount(0);
});

test('un archivo que no es .txt se explica', async ({ page }) => {
  await page.goto('/#/lessons');
  await page.getByLabel(es['custom.file']).setInputFiles('tests/fixtures/imagen.csv');
  await expect(page.getByTestId('custom-status')).toContainText(es['custom.error.type']);
});
