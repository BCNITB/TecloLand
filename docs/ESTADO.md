# Estado de TecloLand
(Mantener < 30 líneas. Claude lo lee al empezar cada sesión.)

## Etapa actual
Etapa 2 – Sistema de diseño y accesibilidad (pendiente de iniciar)

## Completado
- Etapa 0 (arquitectura aprobada el 2026-11-29). `docs/PLAN.md`: requisitos y etapas 0-11
- `docs/ARQUITECTURA.md`: carpetas, módulos, datos, dependencias y pruebas
- Comandos y agente en `.claude/`; `.gitignore` activo
- Etapa 1: Vite + Svelte 5 + TS, ESLint/Prettier, Vitest, Playwright + axe y PWA offline
  - Rutas por hash `src/core/router/`, textos `src/i18n/` (`t()`), `App.svelte`, `NavBar`, `ScreenLayout` y 5 pantallas
  - `tests/a11y` (axe por pantalla), `tests/e2e` (teclado, salto, offline): `npm run test:a11y`, `npm run test:e2e`

## Decisiones tomadas
- Framework UI: Svelte; `vite-plugin-pwa`, `jsdom` y `fake-indexeddb` aceptadas con la arquitectura
- Nombre de la app: TecloLand (provisional)
- Espacio repite la voz salvo si es la tecla objetivo; alternativas: botón y F2
- TypeScript 6 (`typescript-eslint` y `svelte-check` no admiten la 7); versiones exactas en `package.json`
- Playwright usa Edge del sistema (sin descargar navegadores); la actualización PWA espera a cerrar la app
- Límites entre módulos vigilados por ESLint; `phaser@3` y `fake-indexeddb` se instalan al usarlos

## Pendiente / problemas conocidos
- `settings.json` sigue en la raíz, sin efecto: moverlo a `.claude/` cambia permisos; falta un sí explícito
- Origen y licencia de los audios (decidir antes de la Etapa 3)
- `npm audit`: avisos moderados (`glob`/`minimatch` vía `vite-plugin-pwa`), solo en compilación; sin arreglo compatible
- `base.css` e icono son provisionales hasta la Etapa 2

## Siguiente acción
Ejecutar `/etapa 2`.
