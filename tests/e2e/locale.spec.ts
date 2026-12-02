import { expect, test, type Page } from '@playwright/test';
import es from '../../src/i18n/es.json' with { type: 'json' };
import eu from '../../src/i18n/eu.json' with { type: 'json' };
import gl from '../../src/i18n/gl.json' with { type: 'json' };
import { begin } from '../helpers/play';
import { ALL_LOCALES, fakeSpeech } from '../helpers/speech';

// Como la primera vez: sin el idioma que pone la configuración de las pruebas.
test.use({ storageState: { cookies: [], origins: [] } });

// Con voz en los 4 idiomas no sale el aviso de que falta.
test.beforeEach(({ page }) => fakeSpeech(page, ALL_LOCALES));

const root = (page: Page) => expect(page.locator('html'));

test('arranca en castellano y se cambia antes de crear un perfil, sin recargar', async ({ page }) => {
  await page.goto('/');
  await root(page).toHaveAttribute('lang', 'es');
  await expect(page.getByRole('link', { name: es['home.start'] })).toBeVisible();
  const option = page.getByRole('radio', { name: 'Euskara' });
  await expect(option.locator('..')).toHaveAttribute('lang', 'eu');
  await option.check();
  await root(page).toHaveAttribute('lang', 'eu');
  await expect(page.getByRole('link', { name: eu['home.start'], exact: true })).toBeVisible();
  await expect(option).toBeFocused();
  await page.reload();
  await root(page).toHaveAttribute('lang', 'eu');
});

test('dos perfiles conservan su idioma y sus ajustes', async ({ page }) => {
  await page.goto('/#/profile');
  await page.getByRole('button', { name: es['profile.new'] }).click();
  await page.getByLabel(es['profile.alias']).fill('Ana');
  await page.getByRole('radio', { name: 'Euskara' }).check();
  await page.getByRole('button', { name: es['profile.save'] }).click();
  await expect(page.getByTestId('profile-status')).toHaveText(`${eu['profile.created']} Ana`);

  await page.goto('/#/settings');
  await page.getByRole('radio', { name: eu['settings.theme.highContrast'] }).check();
  await page.goto('/#/profile');
  await page.getByRole('button', { name: eu['profile.new'] }).click();
  await page.getByLabel(eu['profile.alias']).fill('Leo');
  await page.getByRole('radio', { name: 'Castellano' }).check();
  await page.getByRole('button', { name: eu['profile.save'] }).click();
  await root(page).toHaveAttribute('lang', 'es');
  await root(page).toHaveAttribute('data-theme', 'light');

  await page.getByRole('radio', { name: 'Ana' }).check();
  await root(page).toHaveAttribute('lang', 'eu');
  await root(page).toHaveAttribute('data-theme', 'highContrast');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(eu['profile.title']);
  await expect(page.getByTestId('profile-status')).toHaveText(`${eu['profile.selected']} Ana`);
  await page.reload();
  await root(page).toHaveAttribute('data-theme', 'highContrast');
  await page.getByRole('radio', { name: 'Leo' }).check();
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(es['profile.title']);
});

test('con datos de la versión anterior sigue en castellano y con su progreso', async ({ page }) => {
  // Sin la app abierta: se deja la base tal como la creaba la versión 1.
  await page.route('**/vacia', (route) => route.fulfill({ contentType: 'text/html', body: '<p>.</p>' }));
  await page.goto('/vacia');
  await page.evaluate(async () => {
    localStorage.setItem('tecloland.settings', JSON.stringify({ schemaVersion: 1, theme: 'dark' }));
    const ids = ['home-01-fj', 'home-02-dk', 'home-03-sl', 'home-04-aene'];
    const progress = Object.fromEntries(ids.map((id) => [id, { completed: true, attempts: 1 }]));
    await new Promise<void>((resolve, reject) => {
      const request = indexedDB.open('tecloland', 1);
      request.onerror = () => reject(new Error('IndexedDB'));
      request.onupgradeneeded = () => {
        const profiles = request.result.createObjectStore('profiles', { keyPath: 'id' });
        profiles.put({ schemaVersion: 1, id: 'old', alias: 'Lu', avatarId: 'fox', progress });
        request.result.createObjectStore('meta').put('old', 'activeProfile');
      };
      request.onsuccess = () => {
        request.result.close();
        resolve();
      };
    });
  });
  await page.goto('/#/lessons');
  await root(page).toHaveAttribute('lang', 'es');
  await root(page).toHaveAttribute('data-theme', 'dark');
  await expect(page.getByText(es['lessons.completed']).first()).toBeVisible();

  // La palabra lleva su idioma, sea cual sea el de la interfaz.
  await page.goto('/#/lesson/home-05-words');
  await begin(page);
  await expect(page.getByTestId('lesson-item')).toHaveAttribute('lang', 'es');

  await page.goto('/#/settings');
  await page.getByRole('radio', { name: 'Galego' }).check();
  await page.goto('/#/lessons');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(gl['lessons.title']);
  await expect(page.getByText(gl['lessons.completed'])).toHaveCount(0);
});

test('las lecciones van en el idioma elegido, con su título', async ({ page }) => {
  await page.goto('/#/profile');
  await page.getByRole('button', { name: es['profile.new'] }).click();
  await page.getByRole('radio', { name: 'Euskara' }).check();
  await page.getByRole('button', { name: es['profile.save'] }).click();
  await root(page).toHaveAttribute('lang', 'eu');
  await page.getByRole('button', { name: eu['profile.unlock.button'] }).click();
  await page.getByRole('dialog').getByRole('button', { name: eu['profile.unlock.confirm'] }).click();
  await expect(page.getByTestId('unlock-status')).toHaveText(eu['profile.unlock.done']);

  await page.goto('/#/games');
  expect(await page.getByRole('combobox').locator('option').count()).toBeGreaterThan(25);
  await page.goto('/#/lesson/home-05-words');
  await expect(page.getByRole('heading', { level: 1 })).toHaveText(eu['lessons.home05.title']);
  await page.getByRole('button', { name: eu['lesson.start'] }).click();
  await expect(page.getByTestId('lesson-item')).toHaveAttribute('lang', 'eu');
  await expect(page.getByTestId('lesson-item')).toHaveText('jaka');
});
