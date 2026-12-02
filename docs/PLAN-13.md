# Plan 13 – Lecciones y voz por idioma, desbloqueo, pruebas de velocidad y texto con deslizador

Encargo: `docs/ENCARGO-13.md` (sus «Decisiones» mandan). Estado: **aprobado** (1-12-2026) con todas las propuestas (→) de §4; sin código.

**Orden aprobado:** A → B → C1 → **D → C2 gl → C2 ca → C2 eu** → E1 → E2 → F. D va antes que C2: si no, una voz castellana leería el contenido nuevo.
Las etapas I y J de `PLAN-12.md` quedan aparte, sin hacer; F cubre parte de ellas.

## 1. Cambios de esquema

| Dato | Cambio | Migración | Etapa |
|---|---|---|---|
| `Settings.textScale` | de 4 opciones a rango 1–2, paso 0,05 | Ninguna; los valores viejos caben. Fuera de rango se ajusta (3 → 2; antes, 1) | A |
| `Profile.unlockedAll` | `boolean` nuevo | Ausente = `false`; sigue la versión 2 | B |
| `Lesson.lang` | lo pone el catálogo según la carpeta; no va en el JSON. Sin él en las añadidas | Ninguna (no se guarda) | C1 |
| `Settings` v3: `voice` → `voices` | `Partial<Record<Locale, VoiceChoice>>` | v1 y v2: la voz pasa a `voices[locale]` | D |
| `Settings.voiceNotices` | `Locale[]`: idiomas con el aviso ya visto | Ausente = `[]` | D |
| `Profile.speedBests` | `Partial<Record<Locale, SpeedBest>>` (`netPpm`, `accuracy`, `at`) | Ausente = `{}`; sigue la versión 2 | E2 |

- `Profile` no sube de versión: `parseProfile` descarta versiones desconocidas, y una copia antigua de la PWA perdería de vista el perfil. A cambio, esa copia borraría los campos nuevos al guardar.
- `Settings` sí admite v3: una versión desconocida se valida campo a campo (una copia antigua solo pierde la voz elegida).
- IndexedDB sigue en la versión 2: no hay almacenes nuevos. La copia exportada lleva los campos nuevos sin cambios.
- Progreso: los ids de lección no cambian, así que se conserva en los 4 idiomas, aunque el de gl/ca/eu se hizo con palabras castellanas.

## 2. Archivos por etapa

### A – Deslizador
- Tocar: `core/settings/model.ts`, `ui/screens/Settings.svelte`, `i18n/*.json` (fuera `settings.textScale.{1,1.25,1.5,2}`), `settings.test.ts`, `tests/e2e/settings.spec.ts` (hoy busca el radio «Enorme»).
- `RangeField` ya da %, 44 px y teclado nativo: sin cambios salvo que falle el foco. `applySettings.ts` no cambia; revisar su prueba y `profileSettings.test.ts`.
- `parseSettings` solo ajusta al rango, como los demás: el paso lo pone el control.

### B – Desbloqueo
- Tocar: `core/storage/model.ts` y `store.ts` (`profiles.setUnlockedAll`), `core/lessons/progress.ts`, `ui/screens/Profile.svelte`, i18n, `REVISION_TRADUCCIONES.md`.
- Crear: `ui/profile/UnlockAll.svelte` (botón, `Dialog`, aviso), `tests/e2e/unlock.spec.ts`.
- Usos de `isUnlocked`: `Game`, `Games`, `Lesson`, `Lessons`. De `nextLesson`: `Lessons`, `LessonResult`. Los juegos dependen del desbloqueo, así que también se abren.
- `unlockedAll` llega desde `profiles` (p. ej. `profiles.unlockedAll()`), no desde los ajustes: no se pierde al restablecerlos.
- Tests: `storage.test.ts`, `lessons.test.ts`. La copia del perfil en las pruebas (`tests/helpers/saved.ts`) puede necesitar el campo.

### C1 – Infraestructura de lecciones
- Mover los 30 JSON a `data/lessons/es/`; `gl/`, `ca/` y `eu/` quedan vacías hasta C2 (pregunta 3). Crear `data/words/{gl,ca,eu}.json`.
- Tocar: `core/lessons/{catalog,library,types,index}.ts`, `core/words/words.ts`, `games/magicWords/model.ts` (pasa el idioma de la lección), `ui/lessons/LessonPlay.svelte` (`lang` sale de la lección), `LessonResult`, `Stats`, `Games`, `GameDemo`, `Lessons`.
- `LESSONS` (constante) desaparece: se usa `lessonsFor(locale)` dentro de `$derived`, para que cambie en caliente. El orden y los ids los marca `es`.
- Tests: `lessons.test.ts`, `words.test.ts`, `magicWords/model.test.ts`; rutas en `tests/helpers/lessons.ts` (30 importaciones), `e2e/games.spec.ts`, `e2e/lessons.spec.ts`.
- `titleKey` e `introKey` ya salen en el idioma activo. Una lección de reserva en castellano mostrará título traducido y palabras con `lang="es"`.
- Si el idioma cambia con una lección abierta, la sesión en curso sigue con la suya hasta salir.

### D – Voz en el idioma elegido
- Tocar: `i18n/locale.ts` (fuera `VOICE_LOCALE`), `core/voice/{speechEngine,messages,missingNotice,types,index,audioEngine}.ts`, `core/settings/model.ts` (v3), `ui/components/{VoiceField.svelte,voiceGroups.ts}`, `ui/screens/Settings.svelte`, `App.svelte`, i18n.
- Crear: `core/voice/platform.ts` (sistema a partir del `userAgent`; prueba propia), `ui/components/VoiceHelp.svelte` (`Dialog`), prueba e2e con síntesis falsa.
- `VoiceMessage.spoken` desaparece; `clips` sigue para audios. `audioEngine.canSpeak` solo si el idioma es castellano. `message.lang` decide la voz (palabras de reserva en `es`, `.txt` sin idioma = el activo).
- `KEY_GROUPS`/`NAMED`: faltan à, è, ò, ï y el conjunto `l·l` para català. Claves `voice.keys.*` nuevas en los 4 JSON; se revisan los nombres de teclas de gl/ca/eu.
- `npm run audio` lee `es.json`: sigue siendo solo castellano, y las claves nuevas aumentan los 173 audios pendientes.
- `voices` de un idioma solo se usa con ese idioma; la voz guardada que falte no se borra.
- El aviso no sale en el modo lector de pantalla, con la voz apagada, en la zona de escritura ni a mitad de un juego: espera a estar fuera. Devuelve el foco al cerrar.
- Tests: `engines`, `service`, `messages`, `settings`, `profileSettings`; e2e `voice` y `locale`.

### C2 – Contenido (una sesión por lengua)
- Tocar solo `data/lessons/<lang>/*.json`, `data/words/<lang>.json`, títulos e introducciones `lessons.*`/`voice.lessons.*` de esa lengua, `REVISION_TRADUCCIONES.md` y su test.
- **gl:** á é í ó ú ñ, NH, CH, LL. **ca:** à è é í ï ò ó ú ü ç l·l. **eu:** sin tildes; las lecciones 22-24 usan TX, TS, TZ, Z, X y mayúsculas.
- Mismos ids: los de tildes (`caps-22-aei`…) dejan de describir el contenido en ca/eu; no se ven en la interfaz (sí en la URL).
- El test exige que cada carácter se teclee en `es-ES.json` y solo use teclas ya enseñadas; hoy supone las teclas de castellano: se calcula por idioma.
- Vocabulario: al menos 20 palabras con criatura por idioma; las criaturas existentes se reutilizan (26).

### E1 – Velocidad: núcleo
- Crear `core/speedTest/`: `types`, `texts`, `compare`, `metrics`, `session`, `index` y sus tests; `data/speedTests/{gl,es,ca,eu}.json` (≥ 10 textos por idioma: 5 por `ageLevel`, 80-300 caracteres).
- `compare`: matriz de distancia de edición por caracteres NFC, O(n·m); con 300 × 400 caracteres, unos ms. Empates: sustituir antes que sobrar/faltar. Unidades = caracteres (`[...texto]`).
- Con límite de tiempo, se compara solo con la parte del original alcanzada: el final no escrito no cuenta como error.
- Errores = sustituidos + sobrantes + faltan. % de error = errores / max(longitud original, escrita); acierto = 100 − error. ppm = (escritos/5)/min; netas = max(0, ppm − errores/min). Texto vacío: todo 0, sin dividir por cero.

### E2 – Velocidad: pantalla
- Crear: `ui/screens/SpeedTest.svelte`, `ui/speedTest/{SpeedPlay,SpeedText,SpeedResult}.svelte`, `tests/e2e/speedTest.spec.ts`.
- Tocar: `core/router/router.ts`, `ui/screens/index.ts`, `ui/screens/Lessons.svelte`, `core/storage/{model,store}.ts`, `ui/keyboard/KeyZone.svelte`, i18n. `SCREENS` toma la ruta nueva sola (a11y).
- `KeyZone` hoy repite la voz con Espacio si no es el objetivo: necesita una propiedad para desactivarlo. F2 sigue, y repite las instrucciones. Escape sale de la zona (WCAG 2.1.2).
- Con Bloq Mayús se avisa como en las lecciones (visual). Las teclas muertas ya las resuelve `core/input`.
- Marcas del resultado: sustituido = subrayado ondulado + texto accesible; sobrante = tachado; falta = hueco con «·» y marco. Además, una lista de errores en texto, que el lector lee por separado.

### F – Cierre
- Solo pruebas y documentos: `ESTADO.md`, `MANUAL.md`, `REVISION_TRADUCCIONES.md`, `GUIA-LECCIONES.md` (nuevas carpetas), `AUDIOS.md`, `ARQUITECTURA.md` (módulo `speedTest`).
- `CLAUDE.md`: mapa con `data/lessons/{lang}` y `core/speedTest`; y la excepción a «tecla objetivo: siempre voz» en las pruebas de velocidad.

## 3. Riesgos

1. **Pocas voces locales de gl y eu** (y según el equipo, ca): muchos niños verán el aviso y seguirán sin voz. Qué ofrece cada sistema está **sin comprobar**; se mira en D antes de escribir instrucciones.
2. **El aviso sale también en las pruebas** si el equipo no tiene la voz: las e2e/a11y en gl/ca/eu (y en un servidor, también es) deben marcarlo como visto o usar síntesis falsa.
3. **Contenido sin revisión nativa**, sobre todo euskara: no publicar C2 sin ella.
4. Al mover los JSON, las rutas de las pruebas y la PWA cambian: se revisa el tamaño (de 30 a 120 lecciones, unos 60-80 KB más) y la prueba offline.
5. Al pasar `voices[locale]` desde v2, quien tuviera la app en gl con una voz castellana la conserva y oirá gallego con esa voz.
6. Barra de navegación con 6 entradas a 320 px y letra al 200 %: ocupará más filas (reajuste WCAG 1.4.10).
7. Texto al 200 % en los resultados: dos textos largos, en columna.
8. El niño puede desbloquear todo por su cuenta (pregunta 2).

## 4. Preguntas y decisiones aprobadas (→)

1. **A – Rango:** ¿1–2 con paso 0,05? → Sí. Se pierden los nombres («Grande», «Enorme»): se anuncia el %.
2. **B – Quién desbloquea:** ¿basta el `Dialog` o lo protege un adulto? → Basta el `Dialog`; es reversible. Con juegos incluidos.
3. **C1 – gl/ca/eu provisionales:** ¿copias de `es` o carpeta vacía? → Vacía: la reserva en `es` con `lang="es"` es más honesta que una copia que se declararía en gl; y sin duplicar 90 JSON.
4. **C1 – Orden D antes de C2:** ¿vale? → Sí, por lo dicho arriba. Progreso de gl/ca/eu: se conserva.
5. **D – Voz elegida:** ¿una por idioma, o una sola? → Una por idioma (`voices`); se puede elegir una de otro idioma a propósito. Si no hay ninguna del idioma y no se eligió otra, texto sin voz.
6. **D – «Una vez por perfil e idioma»:** ¿para siempre o por visita? → Para siempre (guardado) y, desde entonces, solo en Ajustes; cambiar a un idioma nuevo sin voz lo muestra.
7. **E1/E2 – Retroceso, letras y límite:** ¿Retroceso sin penalizar? ¿tiempo? → Retroceso libre, borra el último carácter y lo corregido no cuenta como error. Sin límite al principio; 1/2/3 min solo si `noTimeLimits` está apagado. Termina al escribir tantos caracteres como el texto o con Intro.
8. **E2 – Menú y marcas:** ¿sexta entrada del menú? ¿qué cuenta como mejor marca? → Sí, entra en el menú (lo pide el encargo). Mejor marca = ppm netas con acierto ≥ 80 %; sin estrellas ni pegatinas, y sin guardar los textos escritos.
