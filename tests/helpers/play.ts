import { expect, type Page } from '@playwright/test';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { LESSONS } from './lessons';

/** «5 de 20», como lo dice el juego. */
export function of(done: number, total: number): string {
  return es['lesson.count'].replace('{done}', String(done)).replace('{total}', String(total));
}

/** Teclas de una lección, en orden. Todas son de un carácter. */
export function keysOf(lessonId: string): string[] {
  const lesson = LESSONS.find(({ id }) => id === lessonId);
  if (!lesson) throw new Error(lessonId);
  return lesson.exercises.flatMap(({ items, repeat }) =>
    Array.from({ length: repeat }, () => items.flatMap((item) => [...item])).flat(),
  );
}

export async function begin(page: Page) {
  await page.getByRole('button', { name: es['lesson.start'] }).click();
  await expect(page.getByRole('application')).toBeFocused();
}

/** Playwright no sabe pulsar la Ñ ni las tildes: se envía la tecla del teclado español. */
export async function typeKeys(page: Page, keys: readonly string[]) {
  for (const key of keys) {
    if (/^[a-z0-9]$/i.test(key)) await page.keyboard.press(key);
    else {
      await page.getByRole('application').evaluate((zone, value) => {
        const code = value === 'ñ' ? 'Semicolon' : '';
        const init = { code, key: value, bubbles: true, cancelable: true };
        zone.dispatchEvent(new KeyboardEvent('keydown', init));
      }, key);
    }
  }
}

/** Termina las cuatro primeras lecciones con el perfil que se crea solo. */
export async function openAllLessons(page: Page) {
  for (const { id } of LESSONS.slice(0, 4)) {
    await page.goto(`/#/lesson/${id}`);
    await begin(page);
    await typeKeys(page, keysOf(id));
    await expect(page.getByRole('heading', { name: es['lesson.result'] })).toBeVisible();
  }
}
