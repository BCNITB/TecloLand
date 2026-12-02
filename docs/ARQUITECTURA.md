# Arquitectura de TecloLand (aprobada el 2026-11-29)

## 1. Carpetas
```
public/audio/es/{keys,feedback,ui}/   audios + manifest.json
public/fonts/                         Lexend, OpenDyslexic (woff2 locales)
src/main.ts, App.svelte               arranque y rutas (hash, hosting estático)
src/ui/{components,screens,keyboard,theme}/
src/games/                            BaseScene.ts, loader.ts y una carpeta por juego
src/core/{lessons,voice,input,storage,settings,rewards,speedTest}/
src/data/lessons/<idioma>/*.json      contenido pedagógico (gl, es, ca, eu)
src/data/speedTests/<idioma>.json     textos de las pruebas de velocidad
src/data/layouts/es-ES.json           tecla → code, carácter, mano, dedo
src/i18n/es.json                      textos de usuario
tests/e2e/, tests/a11y/               Playwright; los unitarios van junto a su módulo
scripts/                              generación y validación de audios y lecciones
```

## 2. Módulos y dependencias
`ui` y `games` dependen de `core`; `core` no importa Svelte ni Phaser; `games` no importa `ui`.

| Módulo | Responsabilidad | API principal |
|---|---|---|
| `core/input` | Normaliza teclado; combina teclas muertas | `createKeyInput(zona, distribución).subscribe(fn)`, `keySequence` |
| `core/lessons` | Estado puro de la sesión y métricas | `createSession(lesson)`, `press(input)`, `target` |
| `core/voice` | Cola, interrupción, audio → síntesis → solo texto | `say(msg, priority)`, `repeat()`, `stop()` |
| `core/storage` | Perfiles y progreso, migraciones | `ProfileRepository` |
| `core/settings` | Ajustes observables y persistentes | `settings.get/set/subscribe` |
| `core/rewards` | Estrellas y colección | `computeRewards(result)` |
| `core/speedTest` | Prueba de velocidad: compara (distancia de edición NFC), mide ppm/acierto, reloj y textos | `createSpeedSession`, `compare`, `measure`, `pickSpeedText` |
| `games` | Vista de una sesión; no puntúa por su cuenta | `GameAdapter { mount, pause, destroy }` |

Flujo: tecla → `input` → `lessons` → evento (`target`, `hit`, `miss`, `done`) → voz + teclado + juego + `aria-live`.
Los juegos emiten eventos semánticos; la UI los anuncia. Así el equivalente accesible no depende del canvas.

## 3. Decisiones técnicas
- **UI:** Svelte (bundle menor y avisos de accesibilidad al compilar). Juegos Phaser con carga diferida.
- **Acierto por carácter (`event.key`)**; `event.code` sirve para resaltar, elegir dedo y detectar distribución distinta.
- **Teclas muertas:** con `key === "Dead"`, se guarda el acento según `code` + Mayús (´ `Quote`, ¨ Mayús+`Quote`,
  ` `BracketLeft`, ^ Mayús+`BracketLeft`) y se combina con la siguiente letra; si llega ya compuesta, se acepta tal cual.
  El comportamiento varía por navegador: se comprueba a mano en la Etapa 4.
- **Espacio:** repite la voz salvo que el objetivo sea el espacio o haya un botón con foco. Siempre hay además
  botón grande y F2.
- **Repetición automática** (`event.repeat`) ignorada; ayuda a las dificultades motoras.
- **Nunca se capturan** Tab, Escape ni atajos con Ctrl/Alt/Meta. AltGr sí se admite para caracteres.
- **Lector de pantalla:** zona de juego con `role="application"`, limitada y con instrucciones antes de entrar;
  Escape sale. Ajuste «Uso lector de pantalla»: la voz propia calla y anuncia `aria-live`, para no duplicar.
- **Voz sin autoplay:** se activa tras el primer gesto («Empezar»). Solo voces `localService` para no enviar texto fuera;
  si no hay audio ni voz local del idioma, queda el texto visible y `aria-live`, y `VoiceHelp` explica una vez cómo instalarla.
- **Persistencia:** ajustes en localStorage; perfiles y progreso en IndexedDB; si falla, memoria con aviso amable.

## 4. Modelo de datos
```ts
type Finger = 'pinky' | 'ring' | 'middle' | 'index' | 'thumb';
interface LayoutKey {
  code: string; base: string; shift?: string; altGr?: string;
  dead?: ('base' | 'shift' | 'altGr')[]; hand: 'left' | 'right'; finger: Finger; row: 0 | 1 | 2 | 3 | 4; width?: number;
}
interface Lesson {
  schemaVersion: 1; id: string; order: number;
  stage: 'home' | 'top' | 'bottom' | 'numbers' | 'capsAccents' | 'words' | 'phrases';
  titleKey: string; introKey: string;          // claves de i18n; introKey es `voice.*`
  newKeys: string[];
  exercises: { id: string; kind: 'key' | 'word' | 'phrase'; items: string[]; repeat: number }[];
  unlock: { requires: string[] };              // basta completarlas; sin nota mínima
  games: ('balloons' | 'race' | 'catch' | 'magicWords')[];
}
interface Profile {
  schemaVersion: 1; id: string; alias: string; avatarId: string; createdAt: string;
  progress: Record<string, LessonProgress>;
  keyStats: Record<string, { hits: number; misses: number; totalMs: number }>;
  rewards: { stars: number; collectibles: string[] };
}
interface LessonProgress {
  completed: boolean; bestAccuracy: number;    // 0..1
  bestCpm: number; attempts: number; lastPlayedAt: string;
}
interface Settings {
  schemaVersion: 1; voiceOn: boolean; voiceRate: number; voiceVolume: number;
  screenReaderMode: boolean; soundsOn: boolean; theme: 'system' | 'light' | 'dark' | 'highContrast';
  textScale: 1 | 1.25 | 1.5 | 2; font: 'lexend' | 'openDyslexic';
  motion: 'system' | 'reduced'; noTimeLimits: boolean;
}
```
Ejemplo de lección:
```json
{
  "schemaVersion": 1, "id": "home-01-fj", "order": 1, "stage": "home",
  "titleKey": "lessons.home01.title", "introKey": "voice.lessons.home01-intro",
  "newKeys": ["f", "j"],
  "exercises": [{ "id": "e1", "kind": "key", "items": ["f", "j"], "repeat": 5 }],
  "unlock": { "requires": [] },
  "games": ["balloons", "race"]
}
```
Los ajustes son del dispositivo. `noTimeLimits` es `true` por defecto.

## 5. Dependencias (versiones fijadas en la Etapa 1)
- Ejecución: `svelte`, `phaser@3`. Sin router, gestor de estado ni librería de IndexedDB (módulos propios pequeños).
- Desarrollo: `vite`, `typescript`, `@sveltejs/vite-plugin-svelte`, `svelte-check`, `eslint`, `typescript-eslint`,
  `eslint-plugin-svelte`, `prettier`, `prettier-plugin-svelte`, `vitest`, `@playwright/test`, `@axe-core/playwright`.
- Fuera del stack: `vite-plugin-pwa` (genera precaché y manifest sin escribir el service worker a mano);
  `jsdom` y `fake-indexeddb` (tests de DOM y almacenamiento).
- Fuentes Lexend y OpenDyslexic: verificar e incluir su licencia en el repo.

## 6. Plan de pruebas
| Nivel | Qué cubre | Cuándo |
|---|---|---|
| Vitest | Entrada (Ñ, á, ü, Mayús, `repeat`), sesión, métricas, cola de voz con dobles, migraciones | Archivo tocado |
| Validación de datos | Lecciones contra esquema, caracteres escribibles, claves i18n y audios existentes | Al cambiar contenido |
| Playwright | Recorridos solo con teclado, persistencia, offline, cero peticiones externas | Cierre de etapa |
| axe | Cada pantalla en temas claro, oscuro y alto contraste, y al 200 % de texto | Cierre de etapa |
| Manual | NVDA + Firefox/Chrome, VoiceOver + Safari, JAWS, teclado físico español, Chromebook | Etapas 4, 6, 7 y 10 |

axe no detecta todo: foco, anuncios del juego y calidad de la voz se comprueban a mano con guion.

## 7. Riesgos
- Teclas muertas según navegador y sistema → combinador propio y prueba manual temprana.
- Choque entre lector de pantalla y voz → modo dedicado.
- Peso de Phaser → carga diferida y presupuesto de 5 MB medido desde la Etapa 6.
- Audios: origen y licencia por decidir antes de la Etapa 3; la síntesis permite avanzar mientras.
