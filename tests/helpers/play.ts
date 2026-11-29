import { expect, type Page } from '@playwright/test';
import home01 from '../../src/data/lessons/home-01-fj.json' with { type: 'json' };
import home02 from '../../src/data/lessons/home-02-dk.json' with { type: 'json' };
import home03 from '../../src/data/lessons/home-03-sl.json' with { type: 'json' };
import home04 from '../../src/data/lessons/home-04-aene.json' with { type: 'json' };
import home05 from '../../src/data/lessons/home-05-words.json' with { type: 'json' };
import es from '../../src/i18n/es.json' with { type: 'json' };

type LessonJson = Pick<typeof home01, 'id' | 'exercises'>;

const LESSONS: readonly LessonJson[] = [home01, home02, home03, home04, home05];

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

/** Playwright no sabe pulsar la Ñ: se envía la tecla del teclado español. */
export async function typeKeys(page: Page, keys: readonly string[]) {
  for (const key of keys) {
    if (key !== 'ñ') await page.keyboard.press(key);
    else {
      await page.getByRole('application').evaluate((zone) => {
        const init = { code: 'Semicolon', key: 'ñ', bubbles: true, cancelable: true };
        zone.dispatchEvent(new KeyboardEvent('keydown', init));
      });
    }
  }
}

/** Termina las cuatro primeras lecciones sin recargar: el progreso está en memoria. */
export async function openAllLessons(page: Page) {
  for (const { id } of LESSONS.slice(0, 4)) {
    await page.goto(`/#/lesson/${id}`);
    await begin(page);
    await typeKeys(page, keysOf(id));
    await expect(page.getByRole('heading', { name: es['lesson.result'] })).toBeVisible();
  }
}
