import { defineConfig } from '@playwright/test';

export default defineConfig({
  fullyParallel: true,
  reporter: 'dot',
  // Edge del sistema: evita descargar navegadores.
  use: {
    baseURL: 'http://localhost:4173',
    channel: 'msedge',
    // Las pruebas buscan los textos en castellano; sin esto la app arranca en galego.
    storageState: {
      cookies: [],
      origins: [
        {
          origin: 'http://localhost:4173',
          localStorage: [
            { name: 'tecloland.settings', value: JSON.stringify({ schemaVersion: 2, locale: 'es' }) },
          ],
        },
      ],
    },
  },
  projects: [
    { name: 'e2e', testDir: 'tests/e2e' },
    { name: 'a11y', testDir: 'tests/a11y' },
    // Mide tiempos: sin otras pruebas a la vez.
    { name: 'perf', testDir: 'tests/perf', fullyParallel: false },
  ],
  webServer: {
    command: 'npm run preview -- --port 4173 --strictPort',
    url: 'http://localhost:4173',
  },
});
