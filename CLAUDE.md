# TecloLand – Memoria del proyecto

App web de mecanografía accesible para niños (6-12 años). Responde SIEMPRE en español.

## Stack (no cambiar sin preguntar)
TypeScript + Vite · UI: Svelte/React (HTML semántico + ARIA) · Minijuegos: Phaser 3 ·
Voz: audios en `public/audio/es/` + respaldo `speechSynthesis` · Datos: JSON ·
Progreso: localStorage/IndexedDB · PWA offline · Tests: Vitest + Playwright + axe-core.
Sin servidor, sin cuentas, sin analítica, sin CDN (RGPD, menores).

## Comandos
- `npm run dev` · `npm run build` · `npm run lint` · `npm run typecheck`
- `npm run dist`: paquete Windows sin npm (`release/TecloLand-windows.zip`; lanzador `launcher/TecloLand.cs`, compilado con el csc de .NET Framework 4)
- `npm run i18n` (claves, variables y plurales de los 4 idiomas; va dentro de `lint`)
- `npm run test -- <archivo>` (Vitest, SOLO el archivo tocado)
- `npm run test:a11y` (Playwright + axe, solo al cerrar una etapa)

## Mapa de módulos (leer solo el que toque)
- `src/ui/` interfaz y componentes accesibles
- `src/games/` escenas Phaser (`shared/GameScene.ts` y piezas comunes; `demo/` las muestra)
- `src/core/lessons/` motor de lecciones · `src/core/voice/` servicio de voz
- `src/core/input/` teclado (event.code/event.key, Ñ, acentos)
- `src/core/storage/` perfiles y progreso · `src/data/lessons/{gl,es,ca,eu}/*.json` · `src/data/words/{lang}.json`
- `src/core/speedTest/` pruebas de velocidad (núcleo) · `src/ui/speedTest/` pantalla · `src/data/speedTests/{lang}.json`
- `src/i18n/` idiomas (`locale.ts`, `t`, `tn`, `setLocale`) · `docs/REVISION_TRADUCCIONES.md` textos por revisar
- `docs/ESTADO.md` = estado actual del proyecto (LEER PRIMERO)

## Reglas de ahorro de tokens (obligatorias)
1. Al empezar, lee solo `docs/ESTADO.md`. No explores el repo entero.
2. Usa Grep/Glob para localizar antes de leer. Lee por rangos de líneas, no archivos enteros grandes.
3. No releas archivos que ya has leído o editado en esta sesión.
4. Edita con cambios mínimos (reemplazos puntuales). No reescribas archivos completos salvo que sean nuevos.
5. No repitas el código en tu respuesta final: indica solo archivos cambiados y qué se hizo (máx. 10 líneas).
6. No generes explicaciones, tutoriales ni resúmenes que no se pidan.
7. Salidas de comandos: filtra (`| tail -n 30`, `--silent`, `--reporter=dot`). Nunca imprimas logs completos.
8. Tests: ejecuta solo los afectados, no toda la suite, salvo al cerrar etapa.
9. Una etapa cada vez. Al terminar: actualiza `docs/ESTADO.md` y PARA.
10. Si la tarea es grande o ambigua, propón un plan de máx. 8 líneas y espera confirmación antes de codificar.
11. Para investigar mucho código o revisar, delega en un subagente (`revisor`) para no inflar el contexto.
12. Sugiere `/clear` entre etapas y `/compact` si el contexto crece.
13. No añadas dependencias sin justificarlo en una línea.

## Convenciones de código
- TypeScript estricto, sin `any`. Módulos pequeños (< 200 líneas). Comentarios breves en español solo donde aporten.
- Nombres en inglés para código, textos de usuario en `src/i18n/{gl,es,ca,eu}.json` (mismas claves, no hardcodeados).
- Textos con `t(clave, variables)` y plurales con `tn`; en Svelte, dentro de la plantilla o de `$derived` para que cambien con el idioma.
- Accesibilidad innegociable: operable con teclado, foco visible, `aria-live` para el estado de los juegos,
  contraste 4.5:1, objetivos ≥ 44 px, respeta `prefers-reduced-motion`, sin destellos > 3/s.
- Tecla objetivo: siempre voz + resaltado en el teclado en pantalla (lecciones) o en el mundo del juego (juegos).
  Excepción: en las pruebas de velocidad la voz solo da instrucciones y resumen (nada por tecla, sin `aria-live`).
- Nunca castigos ni pantallas de "fracaso" en la UX infantil.

## Definición de "hecho" (por tarea)
Typecheck + lint + test del archivo tocado en verde. Para cerrar etapa: además `test:a11y` sin errores críticos.
