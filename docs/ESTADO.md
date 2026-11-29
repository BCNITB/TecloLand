# Estado de TecloLand
(Mantener < 30 líneas. Claude lo lee al empezar cada sesión.) Etapa actual:
Etapa 9 – Pulido visual y contenido (pendiente de iniciar)
## Completado
- Etapa 0: `docs/PLAN.md` y `docs/ARQUITECTURA.md`. Etapa 1: Vite + Svelte 5 + TS, lint, Vitest, Playwright, PWA, rutas, `t()`
- Etapa 2: `src/core/settings/` (`settings.get/set/reset/subscribe`), `src/ui/theme/` (tokens, fuentes OFL, `applySettings`), `Button`, `Card`, `Dialog`, `OptionGroup`, `Toggle`, `RangeField`, panel de ajustes; axe en 4 variantes
- Etapa 3: `src/core/voice/` (`voice.say/repeat/stop/subscribe`, `keyMessage(event.key)`, `feedbackMessage`), F2 global, `VoiceCaption` (subtítulo `aria-live`), pantalla `#/voiceTest` (fuera del menú), `npm run audio`, `docs/AUDIOS.md`. Etapa 4: `src/core/input/` (`createKeyInput`, `keySequence`, `matchesLayout`), `src/data/layouts/es-ES.json`, `src/ui/keyboard/` (`KeyZone`, `Keyboard`, `Hands`, `FingerHint`), pantalla `#/keyTest` (desde Ajustes)
- Etapa 5: `src/core/lessons/` (`LESSONS`, `findLesson`, `createSession`, `progress`, `isUnlocked`, `nextLesson`), 2 lecciones JSON, `#/lesson/<id>` (`parseParam`, `routeHref(ruta, id)`), `src/ui/lessons/` (`LessonPlay`, `LessonResult`, `TargetText`)
- Etapa 6: Globos. `src/games/` (`loader`, `BaseScene`, `createGame`, `balloons/`), `src/core/sound/` (`sound.play`), `src/ui/games/` (`GameStage`, `readLook`), `#/game/<juego>/<lección>`, `session.upcoming(n)`; `LessonPlay` admite `stage`, y `KeyZone`, `onactive`. Phaser 3.90.0 en diferido (1,2 MB)
- Etapa 7: Carrera, Atrapa-letras y Palabras mágicas (`src/games/race|catch|magicWords`: `model` + escena). `BaseScene` pone espera, rótulo, confeti y meneo del error; `games/shared.ts` (`WORLD`, `WAIT_MS`, `elapse`, `labelSize`). Textos por juego (`game.<juego>.count/result`, `voice.games.<juego>-intro/back/done`), sonidos `step/catch/spark`. Lecciones 3 (S, L), 4 (A, Ñ) y 5 (primeras palabras). `tests/helpers/play.ts`; `dist` 1,7 MB
- Etapa 8: `src/core/storage/` (`profiles.get/create/edit/select/record/remove/clear/exportJson/progress`, IndexedDB `tecloland`, `summarizeKeys`), `src/core/rewards/` (estrellas, 12 pegatinas), `src/ui/profile/`, `TextField`, pantalla `#/adults` (desde Perfil); `tests/e2e/profile.spec.ts`
## Decisiones tomadas
- Framework UI: Svelte; nombre TecloLand (provisional); fuentes de `@fontsource` 5.3.0; sin `fake-indexeddb`: IndexedDB real se prueba en Playwright · TypeScript 6 (`typescript-eslint` y `svelte-check` no admiten la 7); versiones exactas en `package.json` · Playwright usa Edge del sistema; la PWA se actualiza al cerrar la app
- Tema «sistema» se resuelve en JS (`data-theme`, `data-motion`, `data-font`); sin soporte, los ajustes van a memoria con aviso
- Voz: `urgent` corta y vacía la cola, `normal` espera, `low` se descarta si suena algo; `say` resuelve al terminar · Sin voz (apagada, lector, sin voz local, antes del primer gesto) queda el texto; con voz no se anuncia, para no duplicar · Textos hablados en `voice.*` de `es.json` = nombre del audio; mayúscula = letra + `keys.uppercase`
- Teclado: se escucha solo dentro de `KeyZone`; Espacio (si no es el objetivo), botón y F2 repiten la voz; `Dead` sin `preventDefault`; acento que no casa → cuenta la letra · Dedo = color + trazo + texto; teclado y manos son `aria-hidden` y `FingerHint` (`aria-live`) dice lo mismo
- Lecciones: `introKey` es `voice.*`; borrar/flechas/Intro no son error; pausas > 5 s no cuentan en el ritmo; elogio hablado 1 de cada 4 aciertos y tras un error
- Al empezar una palabra se dice entera (por síntesis) y luego cada letra · Palabras mágicas solo se ofrece en lecciones con palabras (4 y 5); sin ninguna abierta, la lista lo explica · Carrera con tiempo: una tortuga (8 s por tecla) llega y espera, nadie pierde; las otras piezas se van a los 20 s y vuelven
- Juegos: canvas `aria-hidden` sin entrada ni sonido de Phaser; el estado va por voz, texto y `role=status` cada 5 aciertos; jugar no completa la lección · Sin «sin límite de tiempo», el globo sube 20 s y vuelve sin contar error; se para fuera de la zona, y con poco movimiento no se mueve · Color = dedo · Efectos sintetizados con WebAudio
- Perfiles: sin ninguno, el primer resultado crea uno sin nombre (se muestra el del dibujo); lecciones y juegos dan 1-3 estrellas por precisión, nunca por ritmo; borrar pide escribir BORRAR y no toca los ajustes; las pestañas se avisan por `BroadcastChannel` · El arranque espera a los datos 1,5 s como mucho · Premio y «terminada» van en un solo mensaje de voz
## Pendiente / problemas conocidos
- Los 4 juegos sin probar con NVDA/VoiceOver, en Chromebook ni de oído (efectos junto a la voz)
- Audios 0 de 129, origen y licencia por decidir; sin probar: escucha humana de cada tecla, iOS/Safari, NVDA/VoiceOver; teclas muertas a mano · Option de Mac (@, €) no se admite
- La copia exportada no se puede importar; Safari puede borrar los datos tras 7 días sin uso; perfil y borrado sin probar con NVDA; emojis provisionales (Etapa 9) · Lecciones 1 a 5 sin escuchar con voz real ni NVDA
- `settings.spec.ts` «el diálogo…» es inestable ya antes de la Etapa 5: esperar al diálogo antes de Tab · `voice.spec.ts` «cada tecla…» es inestable ya en la Etapa 3 (clics `urgent` seguidos se cortan): esperar entre clics
- `settings.json` en la raíz, sin efecto (moverlo a `.claude/` cambia permisos: falta un sí); `npm audit` moderado, solo al compilar
## Siguiente acción
Ejecutar `/etapa 9`.
