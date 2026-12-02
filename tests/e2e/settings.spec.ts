import { expect, test } from '@playwright/test';
import es from '../../src/i18n/es.json' with { type: 'json' };

test.beforeEach(async ({ page }) => {
  await page.goto('/#/settings');
  await expect(page.locator('main h1')).toBeVisible();
});

test('los ajustes se cambian con teclado y siguen al recargar', async ({ page }) => {
  const root = page.locator('html');
  const dark = page.getByRole('radio', { name: es['settings.theme.dark'] });
  await page.getByRole('radio', { name: es['settings.theme.system'] }).first().focus();
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('ArrowDown');
  await expect(dark).toBeChecked();
  await expect(root).toHaveAttribute('data-theme', 'dark');

  await page.keyboard.press('Tab'); // tamaño de la letra
  const scale = page.getByRole('slider', { name: es['settings.textScale'] });
  await expect(scale).toBeFocused();
  await page.keyboard.press('ArrowRight');
  await expect(scale).toHaveAttribute('aria-valuetext', '105 %');
  await page.keyboard.press('End');
  await expect(scale).toHaveAttribute('aria-valuetext', '200 %');
  await page.keyboard.press('Home');
  await expect(scale).toHaveAttribute('aria-valuetext', '100 %');
  await page.keyboard.press('End');
  await page.keyboard.press('Tab'); // tipo de letra
  await page.keyboard.press('ArrowDown');
  const voice = page.getByRole('switch', { name: es['settings.voiceOn'] });
  await page.keyboard.press('Tab');
  await page.keyboard.press('Tab');
  await expect(voice).toBeFocused();
  await page.keyboard.press('Space');
  await page.keyboard.press('Tab'); // selector de voz
  await page.keyboard.press('Tab');
  await page.keyboard.press('ArrowLeft');

  await page.reload();
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(dark).toBeChecked();
  await expect(scale).toHaveAttribute('aria-valuetext', '200 %');
  await expect(voice).not.toBeChecked();
  const rate = page.getByRole('slider', { name: es['settings.voiceRate'] });
  await expect(rate).toHaveAttribute('aria-valuetext', '90 %');
  expect(await page.evaluate(() => getComputedStyle(document.documentElement).fontSize)).toBe('36px');
  const fontLoaded = () =>
    page.evaluate(() =>
      [...document.fonts].some((f) => f.family.includes('OpenDyslexic') && f.status === 'loaded'),
    );
  await expect.poll(fontLoaded).toBe(true);
});

test('el diálogo retiene el foco, se cierra con Escape y restablece', async ({ page }) => {
  const high = page.getByRole('radio', { name: es['settings.theme.highContrast'] });
  const opener = page.getByRole('button', { name: es['settings.reset'] });
  await high.check();
  await opener.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('dialog', { name: es['settings.reset.title'] })).toBeVisible();
  await expect(page.getByRole('button', { name: es['settings.reset.cancel'] })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(opener).toBeFocused();
  await expect(high).toBeChecked();

  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: es['settings.reset.cancel'] })).toBeFocused();
  await page.keyboard.press('Tab');
  await page.keyboard.press('Enter');
  await expect(page.getByText(es['settings.reset.done'])).toBeVisible();
  await expect(opener).toBeFocused();
  await expect(high).not.toBeChecked();
  await expect(page.getByRole('radio', { name: es['settings.theme.system'] }).first()).toBeChecked();
});

test('por defecto sigue las preferencias del sistema', async ({ page }) => {
  const root = page.locator('html');
  await page.emulateMedia({ colorScheme: 'dark', reducedMotion: 'reduce' });
  await expect(root).toHaveAttribute('data-theme', 'dark');
  await expect(root).toHaveAttribute('data-motion', 'reduced');
  await page.emulateMedia({ colorScheme: 'light', reducedMotion: 'no-preference' });
  await expect(root).toHaveAttribute('data-theme', 'light');
  await expect(root).toHaveAttribute('data-motion', 'full');
});

test('si el navegador no deja guardar, avisa y sigue funcionando', async ({ page }) => {
  await page.addInitScript(() => {
    Storage.prototype.setItem = () => {
      throw new Error('bloqueado');
    };
  });
  await page.reload();
  await page.getByRole('radio', { name: es['settings.theme.dark'] }).check();
  await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByText(es['settings.notSaved'])).toBeVisible();
});

test('al arrastrar el tamaño de la letra, el deslizador sigue al puntero y se aplica al soltar', async ({
  page,
}) => {
  const scale = page.getByRole('slider', { name: es['settings.textScale'] });
  await scale.scrollIntoViewIfNeeded();
  const box = await scale.boundingBox();
  if (!box) throw new Error('sin deslizador');
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 8, y);
  await page.mouse.down();
  const values: number[] = [];
  for (let x = box.x + 8; x < box.x + box.width; x += 20) {
    await page.mouse.move(x, y);
    await page.mouse.move(x, y + 1);
    values.push(Number(await scale.inputValue()));
  }
  const size = () => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));
  expect(await size()).toBe(18);
  await page.mouse.up();
  await expect.poll(size).toBeGreaterThan(34);
  expect(values).toEqual([...values].sort((a, b) => a - b));
  expect(values.at(-1)).toBeGreaterThan(1.9);
});
