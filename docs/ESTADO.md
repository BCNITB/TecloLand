# Estado de TecloLand
(Mantener < 30 líneas. Claude lo lee al empezar cada sesión.)

## Etapa actual
Etapa 3 – Servicio de voz (pendiente de iniciar)

## Completado
- Etapa 0: `docs/PLAN.md` (requisitos, etapas 0-11) y `docs/ARQUITECTURA.md` (módulos, datos, pruebas)
- Etapa 1: Vite + Svelte 5 + TS, ESLint/Prettier, Vitest, Playwright + axe, PWA offline, rutas por hash, `t()`
- Etapa 2: `src/core/settings/` (modelo, almacén, `settings.get/set/reset/subscribe`), `src/ui/theme/`
  (tokens, fuentes, `applySettings`), componentes `Button`, `Card`, `Dialog`, `OptionGroup`, `Toggle`, `RangeField`,
  panel de ajustes, fuentes OFL en `public/fonts/`, icono definitivo
  - `test:a11y`: axe en claro, oscuro, alto contraste (7:1) y 200 %; `test:e2e`: teclado, persistencia, diálogo

## Decisiones tomadas
- Framework UI: Svelte; nombre TecloLand (provisional); `phaser@3` y `fake-indexeddb` se instalan al usarlos
- Espacio repite la voz salvo si es la tecla objetivo; alternativas: botón y F2
- TypeScript 6 (`typescript-eslint` y `svelte-check` no admiten la 7); versiones exactas en `package.json`
- Playwright usa Edge del sistema; la actualización PWA espera a cerrar la app
- Tema «sistema» se resuelve en JS (`data-theme`, `data-motion`, `data-font` en `<html>`); tokens nuevos en `tokens.css`
- Fuentes copiadas de `@fontsource` 5.3.0 (sin dependencia npm); ajustes sin soporte caen a memoria con aviso

## Pendiente / problemas conocidos
- Voz, sonidos, lector y tiempo se guardan pero aún no actúan: conectarlos y quitar `settings.soon` (Etapa 3 y ss.)
- Origen y licencia de los audios (decidir antes de la Etapa 3); prueba manual con NVDA/VoiceOver sin hacer
- `settings.json` sigue en la raíz, sin efecto: moverlo a `.claude/` cambia permisos; falta un sí explícito
- `npm audit`: avisos moderados (`glob`/`minimatch` vía `vite-plugin-pwa`), solo en compilación

## Siguiente acción
Ejecutar `/etapa 3`.
