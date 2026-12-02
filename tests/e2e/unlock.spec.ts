import { expect, test } from '@playwright/test';
import es from '../../src/i18n/es.json' with { type: 'json' };

test('abrir todas las lecciones, con aviso, y volver al orden normal', async ({ page }) => {
  await page.goto('/#/profile');
  await expect(page.getByRole('button', { name: es['profile.unlock.button'] })).toHaveCount(0);
  await page.getByRole('button', { name: es['profile.new'] }).click();
  await page.getByRole('button', { name: es['profile.save'] }).click();

  const unlock = page.getByRole('button', { name: es['profile.unlock.button'] });
  const dialog = page.getByRole('dialog');
  await unlock.focus();
  await page.keyboard.press('Enter');
  await expect(dialog).toHaveAccessibleName(es['profile.unlock.title']);
  await page.keyboard.press('Escape');
  await expect(unlock).toBeFocused();

  await unlock.click();
  await dialog.getByRole('button', { name: es['profile.unlock.confirm'] }).click();
  const status = page.getByTestId('unlock-status');
  await expect(status).toHaveText(es['profile.unlock.done']);
  const restore = page.getByRole('button', { name: es['profile.unlock.restore'] });
  await expect(restore).toBeFocused();
  await expect(page.getByTestId('profile-stars')).toHaveText('0');

  await page.reload();
  await expect(restore).toBeVisible();
  await page.goto('/#/lessons');
  await expect(page.locator('details a').first()).toBeVisible();
  await expect(page.getByText(es['lessons.locked'])).toHaveCount(0);
  await expect(page.getByText(es['lessons.completed'])).toHaveCount(0);
  await page.goto('/#/lesson/words-27-long');
  await expect(page.getByText(es['lesson.lockedIntro'])).toHaveCount(0);
  await page.goto('/#/games');
  const lesson = page.getByRole('combobox');
  expect(await lesson.locator('option').count()).toBeGreaterThan(25);
  await expect(lesson).toHaveValue('home-01-fj');

  await page.goto('/#/profile');
  await restore.click();
  await expect(status).toHaveText(es['profile.unlock.undone']);
  await expect(unlock).toBeFocused();
  await page.goto('/#/lessons');
  await expect(page.getByText(es['lessons.locked']).first()).toBeAttached();
});
