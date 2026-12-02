import { expect, test, type Page } from '@playwright/test';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { typeKeys } from '../helpers/play';
import { fakeSpeech, LOCAL, said } from '../helpers/speech';

test.beforeEach(({ page }) => fakeSpeech(page, [LOCAL]));

async function start(page: Page): Promise<string[]> {
  await page.goto('/#/lessons');
  await page.getByRole('link', { name: es['lessons.speed.open'] }).click();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(es['speedTest.title']);
  await page.getByRole('button', { name: es['speedTest.start'] }).click();
  const zone = page.getByRole('application', { name: es['speedTest.zone'] });
  await expect(zone).toBeFocused();
  return [...((await zone.locator('.sr-only').textContent()) ?? '')];
}

test('prueba completa con un error y uno corregido: resultados marcados y mejor marca', async ({ page }) => {
  await page.clock.install();
  const text = await start(page);
  expect(text.length).toBeGreaterThan(50);
  // Solo instrucciones por voz: ninguna tecla se dice.
  await expect.poll(async () => (await said(page)).length).toBeGreaterThan(0);
  const spoken = (await said(page)).length;

  // Una letra mal y corregida con Retroceso; otra (la tercera) mal y sin corregir.
  const wrong = text[2] === 'q' ? 'w' : 'q';
  await typeKeys(page, [text[0]!, 'z']);
  await page.keyboard.press('Backspace');
  await typeKeys(page, [text[1]!, wrong, ...text.slice(3, 10)]);
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: es['speedTest.finish'] })).toBeFocused();
  await page.getByRole('application').focus();
  // La marca solo cuenta con 10 s o más de prueba.
  await page.clock.runFor(20_000);
  await typeKeys(page, text.slice(10));

  await expect(page.getByRole('heading', { name: es['speedTest.result'] })).toBeFocused();
  expect((await said(page)).length).toBe(spoken + 1);
  await expect(page.getByTestId('speed-errors')).toHaveText('1');
  await expect(page.getByTestId('speed-error-list').getByRole('listitem')).toHaveCount(1);
  await expect(page.getByTestId('speed-typed').locator('.substituted')).toHaveCount(1);
  await expect(page.getByTestId('speed-typed')).toContainText(
    es['speedTest.mark.substituted'].split('{')[0]!,
  );
  await expect(page.getByText(text.join(''), { exact: true })).toBeVisible();
  // Con un solo error el acierto pasa del 80 %: es la primera marca.
  await expect(page.getByText(es['speedTest.newBest']).first()).toBeVisible();
  await expect(page.getByTestId('speed-best')).toBeVisible();

  await page.getByRole('button', { name: es['speedTest.repeat'] }).click();
  await expect(page.getByRole('button', { name: es['speedTest.start'] })).toBeVisible();
});

test('Intro termina sin contar lo que falta, y el menú lleva a la prueba', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('navigation').getByRole('link', { name: es['speedTest.title'] }).click();
  await page.getByRole('button', { name: es['speedTest.start'] }).click();
  const text = [...((await page.getByRole('application').locator('.sr-only').textContent()) ?? '')];
  await typeKeys(page, text.slice(0, 5));
  await page.keyboard.press('Enter');
  await expect(page.getByTestId('speed-errors')).toHaveText('0');
  await expect(page.getByText(es['speedTest.errors.none'])).toBeVisible();
  await page.getByRole('button', { name: es['speedTest.another'] }).click();
  await expect(page.getByRole('button', { name: es['speedTest.start'] })).toBeVisible();
});
