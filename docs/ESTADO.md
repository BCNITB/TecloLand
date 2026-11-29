# Estado de TecloLand
(Mantener < 30 líneas. Claude lo lee al empezar cada sesión.)
## Etapa actual
Etapa 5 – Motor de lecciones (pendiente de iniciar)
## Completado
- Etapa 0: `docs/PLAN.md` y `docs/ARQUITECTURA.md`. Etapa 1: Vite + Svelte 5 + TS, lint, Vitest, Playwright, PWA, rutas, `t()`
- Etapa 2: `src/core/settings/` (`settings.get/set/reset/subscribe`), `src/ui/theme/` (tokens, fuentes OFL, `applySettings`),
  `Button`, `Card`, `Dialog`, `OptionGroup`, `Toggle`, `RangeField`, panel de ajustes; axe en 4 variantes
- Etapa 3: `src/core/voice/` (`voice.say/repeat/stop/subscribe`, `keyMessage(event.key)`, `feedbackMessage`), F2 global,
  `VoiceCaption` (subtítulo `aria-live`), pantalla `#/voiceTest` (fuera del menú), `npm run audio`, `docs/AUDIOS.md`
- Etapa 4: `src/core/input/` (`createKeyInput`, `keySequence`, `matchesLayout`), `src/data/layouts/es-ES.json`,
  `src/ui/keyboard/` (`KeyZone`, `Keyboard`, `Hands`, `FingerHint`), pantalla `#/keyTest` (desde Ajustes)
## Decisiones tomadas
- Framework UI: Svelte; nombre TecloLand (provisional); `phaser@3` y `fake-indexeddb` se instalan al usarlos
- Espacio repite la voz salvo si es la tecla objetivo; alternativas: botón y F2
- TypeScript 6 (`typescript-eslint` y `svelte-check` no admiten la 7); versiones exactas en `package.json`
- Playwright usa Edge del sistema; la PWA se actualiza al cerrar la app; fuentes copiadas de `@fontsource` 5.3.0
- Tema «sistema» se resuelve en JS (`data-theme`, `data-motion`, `data-font`); sin soporte, los ajustes van a memoria con aviso
- Voz: `urgent` corta y vacía la cola, `normal` espera, `low` se descarta si suena algo; `say` resuelve al terminar · Sin voz (apagada, lector, sin voz local, antes del primer gesto) queda el texto; con voz no se anuncia, para no duplicar
- Textos hablados en `voice.*` de `es.json` = nombre del audio; mayúscula = letra + `keys.uppercase`
- Teclado: se escucha solo dentro de `KeyZone`; `Dead` sin `preventDefault`; acento que no casa → cuenta la letra · Dedo = color + trazo + texto; teclado y manos son `aria-hidden` y `FingerHint` (`aria-live`) dice lo mismo
## Pendiente / problemas conocidos
- Sonidos y tiempo aún no actúan (quitar `settings.soundsSoon` y `settings.soon` al conectarlos)
- Audios 0 de 107, origen y licencia por decidir; sin probar: escucha humana de cada tecla, iOS/Safari, NVDA/VoiceOver
- Teclado sin probar a mano (teclas muertas en Chrome/Firefox/Safari, NVDA); Option de Mac (@, €) no se admite
- `voice.spec.ts` «cada tecla…» es inestable ya en la Etapa 3 (clics `urgent` seguidos se cortan): esperar entre clics
- `settings.json` en la raíz, sin efecto (moverlo a `.claude/` cambia permisos: falta un sí); `npm audit` moderado, solo al compilar
## Siguiente acción
Ejecutar `/etapa 5`.
