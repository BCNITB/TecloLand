import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import { ROUTES, routeHref } from '../../src/core/router/router';

for (const route of ROUTES) {
  test(`axe sin errores: ${route}`, async ({ page }) => {
    await page.goto(`/${routeHref(route)}`);
    await expect(page.locator('main h1')).toBeVisible();
    const { violations } = await new AxeBuilder({ page }).analyze();
    expect(violations).toEqual([]);
  });
}
