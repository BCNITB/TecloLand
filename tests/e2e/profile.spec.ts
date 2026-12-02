import { expect, test, type Page } from '@playwright/test';
import es from '../../src/i18n/es.json' with { type: 'json' };
import { savedText } from '../helpers/saved';
import { begin, keysOf, typeKeys } from '../helpers/play';
import { ALL_LOCALES, fakeSpeech } from '../helpers/speech';

// Con voz en los 4 idiomas no sale el aviso de que falta.
test.beforeEach(({ page }) => fakeSpeech(page, ALL_LOCALES));

const LESSON = 'home-01-fj';

async function finishLesson(page: Page) {
  await page.goto(`/#/lesson/${LESSON}`);
  await begin(page);
  await typeKeys(page, keysOf(LESSON));
  await expect(page.getByRole('heading', { name: es['lesson.result'] })).toBeVisible();
}

async function createProfile(page: Page, alias: string, avatar: string) {
  await page.getByRole('button', { name: es['profile.new'] }).click();
  await expect(page.getByLabel(es['profile.alias'])).toBeFocused();
  await page.keyboard.type(alias);
  await page.getByRole('radio', { name: avatar }).check();
  await page.getByRole('button', { name: es['profile.save'] }).click();
  await expect(page.getByTestId('profile-status')).toHaveText(`${es['profile.created']} ${alias}`);
  await expect(page.getByRole('button', { name: es['profile.new'] })).toBeFocused();
}

/** Los perfiles que hay en IndexedDB, como texto. */
const savedText = (page: Page) =>
  page.evaluate(
    () =>
      new Promise<string>((resolve, reject) => {
        const request = indexedDB.open('tecloland');
        request.onerror = () => reject(new Error('IndexedDB'));
        request.onsuccess = () => {
          const db = request.result;
          const all = db.transaction('profiles').objectStore('profiles').getAll();
          all.onsuccess = () => {
            db.close();
            resolve(JSON.stringify(all.result));
          };
        };
      }),
  );

test('el progreso y las estrellas siguen tras recargar, sin crear perfil antes', async ({ page }) => {
  await finishLesson(page);
  await expect(page.getByTestId('reward-stars')).toHaveText('3');
  await page.goto('/#/lessons');
  await expect.poll(() => savedText(page)).toContain('"stars":3'); // terminar no avisa de que está guardado
  await page.reload();
  await expect(page.getByText(es['lessons.completed'])).toBeVisible();
  await page.goto('/#/profile');
  await expect(page.getByTestId('profile-stars')).toHaveText('3');
  await expect(page.getByText(es['sticker.flower'])).toBeVisible();

  await page.getByRole('button', { name: es['profile.edit'] }).click();
  await page.getByLabel(es['profile.alias']).fill('Lu');
  await page.keyboard.press('Enter');
  await expect(page.getByRole('button', { name: es['profile.edit'] })).toBeFocused();
  await expect(page.getByTestId('profile-status')).toContainText(es['profile.saved']);
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Lu' })).toBeChecked();
});

test('cada perfil tiene su progreso y se recuerda quién juega', async ({ page }) => {
  await page.goto('/#/profile');
  await createProfile(page, 'Ana', es['avatar.owl']);
  await finishLesson(page);
  await page.goto('/#/profile');
  await createProfile(page, 'Leo', es['avatar.frog']);
  await expect(page.getByTestId('profile-stars')).toHaveText('0');
  await page.getByRole('radio', { name: 'Ana' }).check();
  await expect(page.getByTestId('profile-stars')).toHaveText('3');
  await expect(page.getByTestId('profile-status')).toContainText(es['profile.selected']);
  await page.reload();
  await expect(page.getByRole('radio', { name: 'Ana' })).toBeChecked();
  await page.goto('/#/');
  await expect(page.locator('main')).toContainText('Ana');
});

test('la persona adulta descarga una copia y borra los datos', async ({ page }) => {
  await page.goto('/#/profile');
  await createProfile(page, 'Ana', es['avatar.owl']);
  await page.getByRole('link', { name: es['profile.adults'] }).click();

  await page.evaluate(() => {
    const create = URL.createObjectURL.bind(URL);
    URL.createObjectURL = (blob: Blob) => {
      Object.assign(window, { saved: blob });
      return create(blob);
    };
  });
  const downloading = page.waitForEvent('download');
  await page.getByRole('button', { name: es['adults.export.button'] }).click();
  expect((await downloading).suggestedFilename()).toMatch(/^tecloland-.*\.json$/);
  const text = await page.evaluate(() => (window as unknown as { saved: Blob }).saved.text());
  expect(JSON.parse(text)).toMatchObject({ profiles: [{ alias: 'Ana', avatarId: 'owl' }] });

  await page.getByRole('button', { name: es['adults.delete.one'] }).click();
  const dialog = page.getByRole('dialog');
  await expect(dialog.getByLabel(es['adults.delete.type'])).toBeFocused();
  await dialog.getByRole('button', { name: es['adults.delete.confirm'] }).click();
  const word = dialog.getByLabel(es['adults.delete.type']);
  await expect(word).toBeFocused();
  await expect(word).toHaveAttribute('aria-invalid', 'true');
  await expect(word).toHaveAccessibleDescription(es['adults.delete.mismatch']);
  await dialog.getByLabel(es['adults.delete.type']).fill('borrar');
  await dialog.getByRole('button', { name: es['adults.delete.confirm'] }).click();
  await expect(page.getByTestId('delete-status')).toHaveText(es['adults.delete.done']);
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused();
  await page.reload();
  await expect(page.getByText(es['adults.empty'])).toBeVisible();
});

test('sin IndexedDB se puede jugar y se avisa', async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'indexedDB', { get: () => undefined });
  });
  await finishLesson(page);
  await page.goto('/#/profile');
  await expect(page.getByText(es['profile.notSaved'])).toBeVisible();
  await expect(page.getByTestId('profile-stars')).toHaveText('3');
});

test('otra pestaña abierta ve lo que se ha guardado', async ({ page, context }) => {
  const other = await context.newPage();
  await other.goto('/#/profile');
  await finishLesson(page);
  await expect(other.getByTestId('profile-stars')).toHaveText('3');
});
