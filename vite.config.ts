import { svelte } from '@sveltejs/vite-plugin-svelte';
import { VitePWA } from 'vite-plugin-pwa';
import { defineConfig } from 'vitest/config';
import es from './src/i18n/es.json' with { type: 'json' };

export default defineConfig({
  // Rutas relativas: permite alojar la app en cualquier carpeta estática.
  base: './',
  plugins: [
    svelte(),
    VitePWA({
      // La versión nueva espera a que se cierre la app: nunca se interrumpe una partida.
      registerType: 'prompt',
      injectRegister: 'script-defer',
      workbox: {
        globPatterns: ['**/*.{js,css,html,svg,png,woff2,json,mp3,m4a}'],
        cleanupOutdatedCaches: true,
      },
      manifest: {
        name: es['app.name'],
        short_name: es['app.name'],
        description: es['app.description'],
        lang: 'es',
        display: 'standalone',
        start_url: './',
        scope: './',
        theme_color: '#1d4e89',
        background_color: '#fffdf7',
        icons: [
          { src: 'icons/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: 'icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
    }),
  ],
  test: { environment: 'jsdom', include: ['src/**/*.test.ts'] },
});
