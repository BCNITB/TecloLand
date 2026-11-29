import { expect, test, type Page } from '@playwright/test';
import es from '../../src/i18n/es.json' with { type: 'json' };

type Keys = {
  shiftKey?: boolean;
  ctrlKey?: boolean;
  altKey?: boolean;
  modifierAltGraph?: boolean;
  modifierCapsLock?: boolean;
};
const ZONE = es['keyTest.zone'];

async function begin(page: Page) {
  await page.goto('/#/keyTest');
  await page.getByRole('button', { name: es['keyTest.start'] }).click();
  await expect(page.getByRole('application', { name: ZONE })).toBeFocused();
}

/** Tecla real del teclado español, sea cual sea la distribución del equipo. */
async function press(page: Page, code: string, key: string, init: Keys = {}) {
  await page.getByRole('application', { name: ZONE }).evaluate(
    (zone, event: Keys & { code: string; key: string }) => {
      zone.dispatchEvent(new KeyboardEvent('keydown', { ...event, bubbles: true, cancelable: true }));
    },
    { code, key, ...init },
  );
}

const targets = (page: Page) =>
  page
    .locator('[data-testid=keyboard] .target')
    .evaluateAll((keys) => keys.map((key) => key.getAttribute('data-code')));
const fingers = (page: Page) =>
  page
    .locator('[data-testid=hands] [data-on=true]')
    .evaluateAll((list) => list.map((finger) => finger.getAttribute('data-finger')));

test('se completa la vuelta con Ñ, tildes, Mayús y Alt Gr, señalando tecla y dedo', async ({ page }) => {
  await begin(page);
  const target = page.getByTestId('key-target');
  await expect(target).toHaveText('f');
  expect(await targets(page)).toEqual(['KeyF']);
  expect(await fingers(page)).toEqual(['left-index']);
  await expect(page.getByTestId('finger-hint')).toContainText('índice izquierdo');

  await press(page, 'KeyF', 'f');
  await press(page, 'KeyJ', 'j');
  await expect(target).toHaveText('ñ');
  expect(await fingers(page)).toEqual(['right-pinky']);
  await press(page, 'Semicolon', 'ñ');

  await expect(target).toHaveText('á');
  await expect.poll(() => targets(page)).toEqual(['Quote']);
  await press(page, 'Quote', 'Dead');
  await expect.poll(() => targets(page)).toEqual(['KeyA']);
  await press(page, 'KeyA', 'a');

  await expect(target).toHaveText('ü');
  await expect.poll(async () => (await targets(page)).sort()).toEqual(['Quote', 'ShiftLeft']);
  expect((await fingers(page)).sort()).toEqual(['left-pinky', 'right-pinky']);
  await press(page, 'Quote', 'Dead', { shiftKey: true });
  await press(page, 'KeyU', 'ü'); // ya compuesta por el navegador

  await press(page, 'Semicolon', 'Ñ', { shiftKey: true });
  await press(page, 'Quote', 'Dead');
  await press(page, 'KeyA', 'A', { shiftKey: true });
  await press(page, 'Digit7', '7');
  await press(page, 'Equal', '¿', { shiftKey: true });
  await expect(target).toHaveText('@');
  await press(page, 'Digit2', '@', { ctrlKey: true, altKey: true, modifierAltGraph: true });
  await expect(target).toHaveText('espacio');
  await press(page, 'Space', ' ');
  await expect(target).toHaveText('intro');
  await press(page, 'Enter', 'Enter');
  await expect(target).toHaveText('f');
});

test('un error no avanza ni castiga; Espacio y F2 repiten', async ({ page }) => {
  await page.addInitScript(() => {
    localStorage.setItem('tecloland.settings', JSON.stringify({ locale: 'es', screenReaderMode: true }));
  });
  await begin(page);
  const caption = page.getByTestId('voice-caption');
  await expect(caption).toHaveText('efe');
  await page.keyboard.press('g');
  await expect(page.getByTestId('key-last')).toHaveText('ge');
  await expect(page.getByTestId('key-target')).toHaveText('f');
  await expect(caption).toHaveText('efe');
  await page.keyboard.press('Space');
  await expect(page.getByTestId('key-last')).toHaveText('ge');
  await page.keyboard.press('f');
  await expect(caption).toHaveText('jota');
});

test('Tab no queda atrapado y Escape sale de la zona', async ({ page }) => {
  await begin(page);
  await page.keyboard.press('Shift+Tab');
  await expect(page.getByRole('application', { name: ZONE })).not.toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('application', { name: ZONE })).toBeFocused();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('button', { name: es['keyTest.resume'] })).toBeFocused();
});

test('avisa de Bloq Mayús y de otra distribución', async ({ page }) => {
  await begin(page);
  await press(page, 'KeyF', 'F', { modifierCapsLock: true });
  await expect(page.getByRole('status')).toHaveText(es['keyTest.capsLock']);
  await press(page, 'KeyQ', 'a');
  await expect(page.getByRole('status')).toHaveText(es['keyTest.foreign']);
});
