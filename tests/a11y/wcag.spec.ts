// Criterios de WCAG 2.2 AA que axe no comprueba (docs/INFORME-WCAG.md).
import { expect, test, type Page } from '@playwright/test';
import { SCREENS, unfold, useSettings, VIEWS } from '../helpers/screens';

const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);

// Interlineado, párrafos, letras y palabras de 1.4.12.
const TEXT_SPACING = `
  * { line-height: 1.5 !important; letter-spacing: 0.12em !important; word-spacing: 0.16em !important; }
  p { margin-bottom: 2em !important; }`;

/** Elementos con contenido recortado (los que el navegador recorta a propósito no cuentan). */
const clipped = (page: Page) =>
  page.evaluate(() =>
    [...document.querySelectorAll<HTMLElement>('main *, nav *')]
      .filter((el) => el instanceof HTMLElement && !el.matches('input, select'))
      .filter((el) => !el.closest('[aria-hidden=true], .visually-hidden'))
      .filter((el) => {
        const { overflowX, overflowY } = getComputedStyle(el);
        if (overflowX === 'visible' && overflowY === 'visible') return false;
        return el.scrollWidth > el.clientWidth + 1 || el.scrollHeight > el.clientHeight + 1;
      })
      .map((el) => el.outerHTML.slice(0, 80)),
  );

for (const [name, open] of Object.entries(VIEWS)) {
  test(`objetivos de 44 px (2.5.8): ${name}`, async ({ page }) => {
    await open(page);
    await unfold(page);
    const small = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>('a, button, summary, select, input')]
        .filter((el) => !el.matches('.skip-link, dialog:not([open]) *') && el.getClientRects().length > 0)
        .map((el) => ({ el, box: (el.closest('label') ?? el).getBoundingClientRect() }))
        .filter(({ box }) => Math.min(box.width, box.height) < 43.9)
        .map(({ el, box }) => `${el.outerHTML.slice(0, 80)} ${box.width}×${box.height}`),
    );
    expect(small).toEqual([]);
  });

  test(`reflujo a 320 px y espaciado de texto (1.4.10, 1.4.12): ${name}`, async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await open(page);
    await unfold(page);
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    await page.addStyleTag({ content: TEXT_SPACING });
    expect(await overflow(page)).toBeLessThanOrEqual(0);
    expect(await clipped(page)).toEqual([]);
  });

  for (const textScale of [1, 2] as const) {
    test(`el foco recorre todo y se ve (2.1.2, 2.4.7, 2.4.11): ${name}, letra ×${textScale}`, async ({
      page,
    }) => {
      await useSettings(page, { textScale, screenReaderMode: true });
      await page.setViewportSize({ width: 640, height: 480 });
      await open(page);
      await unfold(page);
      const expected = await page.evaluate(() => {
        // Desde el principio, venga de donde venga el foco.
        const start = document.createElement('span');
        start.tabIndex = -1;
        document.body.prepend(start);
        start.focus();
        const groups = new Set<string>(); // cada grupo de radios es una sola parada
        const stops = 'a[href], button, summary, select, input, [tabindex="0"]';
        return [...document.querySelectorAll<HTMLElement>(stops)].filter((el) => {
          if (el.getClientRects().length === 0) return false;
          if (!(el instanceof HTMLInputElement) || el.type !== 'radio') return true;
          const fresh = !groups.has(el.name);
          groups.add(el.name);
          return fresh;
        }).length;
      });
      const seen = new Set<string>();
      const problems: string[] = [];
      for (let i = 0; i < expected; i++) {
        await page.keyboard.press('Tab');
        const stop = await page.evaluate(() => {
          const el = document.activeElement as HTMLElement;
          const box = el.getBoundingClientRect();
          const style = getComputedStyle(el);
          const caption = document.querySelector('[data-testid=voice-caption]')?.getBoundingClientRect();
          const bottom = caption && caption.height > 0 ? Math.min(innerHeight, caption.top) : innerHeight;
          el.dataset.tabStop ??= String(Math.random());
          return {
            id: el.dataset.tabStop,
            html: el.outerHTML.slice(0, 80),
            outlined: style.outlineStyle !== 'none' && parseFloat(style.outlineWidth) >= 2,
            shown: box.bottom > 0 && box.top < bottom && box.right > 0 && box.left < innerWidth,
          };
        });
        seen.add(stop.id);
        if (!stop.outlined) problems.push(`sin contorno: ${stop.html}`);
        if (!stop.shown) problems.push(`tapado: ${stop.html}`);
      }
      expect(problems).toEqual([]);
      expect(seen.size).toBe(expected);
    });
  }
}

test('cada pantalla tiene un título propio y un solo h1 (2.4.2, 2.4.6)', async ({ page }) => {
  const titles = new Set<string>();
  for (const open of Object.values(SCREENS)) {
    await open(page);
    await expect(page.locator('h1')).toHaveCount(1);
    titles.add(await page.title());
  }
  expect(titles.size).toBe(Object.keys(SCREENS).length);
});

test('con colores forzados se distinguen los botones y el foco', async ({ page }) => {
  await page.emulateMedia({ forcedColors: 'active' });
  await SCREENS.settings?.(page);
  const button = page.locator('main button').first();
  await button.focus();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Tab');
  const style = await button.evaluate((el) => {
    const { borderTopWidth, outlineStyle } = getComputedStyle(el);
    return { border: parseFloat(borderTopWidth), outlineStyle };
  });
  expect(style.border).toBeGreaterThan(0);
  expect(style.outlineStyle).not.toBe('none');
});

test('se puede ampliar y girar la pantalla (1.3.4, 1.4.4)', async ({ page }) => {
  await page.goto('/');
  const viewport = await page.locator('meta[name=viewport]').getAttribute('content');
  expect(viewport).not.toMatch(/user-scalable|maximum-scale/);
  const manifest = (await (await page.request.get('/manifest.webmanifest')).json()) as object;
  expect(manifest).not.toHaveProperty('orientation');
});
