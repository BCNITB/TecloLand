# Añadir un juego

Un juego es **solo un dibujo**: la sesión decide qué tecla toca y si se acierta; la interfaz pone el teclado,
la voz, los efectos y el texto. Phaser no recibe entrada ni reproduce sonido. Modelo más sencillo: `src/games/demo/`.

## Archivos del juego (`src/games/<juego>/`)

- `model.ts`: cálculos puros de posición y tiempo, sin Phaser. `model.test.ts`: sus pruebas.
- `<Juego>Scene.ts`: extiende `GameScene` (`src/games/shared/`).
  - `build()` dibuja lo que toca según `options.session.upcoming(n)`. Debe poder empezar a mitad de partida:
    al cambiar el tema se vuelve a crear la escena.
  - `tick()` coloca las piezas en cada fotograma a partir de `clock` y `waited`.
  - `hit()` reacciona a un acierto. `current()` devuelve la pieza que se mueve un poco al fallar.
  - `assets()` da los SVG que se cargan al abrirlo; `simplify()` quita adornos en equipos lentos.
  - Se anima solo con `this.motion` y `this.juice`; partículas, `this.particles`. Ejemplo completo: `src/games/demo/`.
  - `wait()` solo si el tiempo no sigue la regla común (la pieza se va a los 20 s y vuelve), como en `balloons`.
  - `begin()` avisa de que ha terminado la explicación (cuenta atrás de `race`, con `startKey` en `Game.svelte`).
- `index.ts`: exporta la `GameFactory` con `createGame(new MiEscena(options), options, WORLD)`.

## Dónde registrarlo

1. `src/games/loader.ts`: entrada en `LOADERS` (import diferido, para que Phaser no pese en el inicio).
2. `src/core/lessons/types.ts`: `GAMES`.
3. `games` de cada lección que lo admita y `src/core/lessons/custom/store.ts` (lecciones de archivo).
4. `src/ui/games/GameStage.svelte`: sonido en `HIT_SOUNDS` (notas en `src/core/sound/sound.ts`).
   Si el mundo ya enseña la letra y la mascota, añádelo a `IN_WORLD` de `src/ui/screens/Game.svelte`.
5. `src/ui/games/preview.ts`: vista previa en `DRAW` (los SVG llevan `viewBox`; todo acaba antes de 5 s).
6. `src/i18n/es.json`: `games.<juego>`, `games.<juego>.text`, `game.<juego>.count`, `game.<juego>.result` y
   `voice.games.<juego>-intro`, `-back` y `-done`.
7. Pruebas: `CASES` de `tests/e2e/moreGames.spec.ts` y la lista de `tests/a11y/screens.spec.ts`.
   Las de sin conexión y rendimiento lo incluyen solas.

`npm run typecheck` avisa si falta el sonido, el dibujo o algún texto.

## Añadir una criatura o una palabra

- Palabra: una línea en `src/data/words/<idioma>.json`; tiene que salir en alguna lección de ese idioma (lo comprueba un test).
- Criatura: id en `src/core/rewards/creatures.ts`, dibujo en `src/games/magicWords/` (`buddies`, `fantasy` o `things`)
  y nombre `creature.<id>` en los cuatro idiomas.

## Reglas

- Nadie pierde: el error no quita nada y lo que se va, vuelve. Con `timed` falso, nada depende del tiempo.
- `look.reducedMotion` (`moves` falso): todo quieto y los cambios son fundidos (lo hace `motion`). Nunca destellos ni parpadeos.
- Colores y letra, de `options.look`; el color de la pieza es el del dedo. Mundo de 800 × 320 (`WORLD`).
- Nada que solo se vea: si el dibujo falla, se tiene que poder jugar con el texto, la voz y el teclado.

## Comprobar

```
npm run typecheck
npm run test -- src/games/<juego>
npm run test:e2e -- moreGames offline
npm run test:a11y
npm run test:perf
```
