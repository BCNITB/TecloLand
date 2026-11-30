# Plan 12 – Juegos animados, idiomas y ajustes por perfil (Etapa A)

Encargo completo: `docs/ENCARGO-12.md`. Estado: **aprobado con recortes** (véase §0); B1 hecha. Tamaños y plazos son estimaciones.

## 0. Decisiones de la aprobación (mandan sobre el resto)

- **Solo se traduce la interfaz.** Las lecciones y el vocabulario siguen en castellano: B4 y el contenido por idioma de §2 quedan fuera.
- **Sin voces nuevas** en galego, català ni euskara: de §3 quedan fuera las grabaciones, las tablas de nombres y la voz por idioma. La voz habla siempre en castellano; la pantalla, en el idioma elegido.
- **Cambios posteriores a B3 (mandan)**: el idioma predeterminado es el castellano (también en §2 y §4), y el selector ofrece voces locales de cualquier idioma; una voz gl, ca o eu dice los textos en su idioma, las demás en castellano.
- **Los perfiles existentes no se migran**: se quedan en castellano.
- **El progreso va separado por idioma**; el actual es el de castellano.
- B2 debe poner `lang="es"` a las palabras de las lecciones cuando la interfaz esté en otro idioma.

## 1. Qué se conserva y qué cambia

| Pieza | Decisión | Motivo |
| --- | --- | --- |
| `core/lessons` (sesión, progreso, desbloqueo) | Se conserva | Los juegos siguen a `session`; solo cambia de dónde salen las lecciones |
| `core/lessons/catalog.ts` | Se amplía | `LESSONS` es fijo y en castellano: pasa a ser por idioma |
| `core/storage` | Se amplía | Esquema de perfil 2 y almacén de ajustes (§4) |
| `core/settings` | Se amplía | La API `get/set/reset/subscribe` sigue; cambia dónde se guarda |
| `core/voice` (`service`, cola, prioridades) | Se conserva | Ya es independiente del idioma |
| `core/voice` (`speechEngine`, `index`, `messages`) | Se amplía | `es` fijo en la voz, la carpeta de audios y la tabla de teclas |
| `core/input` | Casi igual | El teclado físico es el español en los cuatro idiomas (§5) |
| `core/sound` | Se amplía | Volumen propio, bajada mientras habla la voz, música y motor |
| `games/*/model.ts` | Se amplían | Lógica pura ya probada |
| `games/BaseScene` y las 4 escenas | Se reescriben | Dibujo mínimo, sin cámara, parallax, mascota ni pool |
| `GameStage`, `LessonPlay`, `look.ts` | Cambios puntuales | Ocultar teclado y manos al jugar; pausa; más datos de aspecto |
| `i18n` | Se amplía | `t()` sin variables, plurales ni cambio de idioma |

## 2. Idiomas

- `src/i18n/`: `locale.ts` (lista, nombre propio, validación), `format.ts` (variables), `index.ts` (`t`, `tn`, `getLocale`, `setLocale`, `subscribeLocale`). Sin dependencias: plurales con `Intl.PluralRules`.
- Cambio en caliente con `createSubscriber` (`svelte/reactivity`), no con runas: Playwright importa `src/i18n` desde Node y allí no se compilan.
- Orden de búsqueda: idioma actual → galego → la propia clave. `es.json` sigue dando el tipo de las claves.
- Los textos que hoy se calculan una vez (opciones de Ajustes, Juegos, formulario de perfil) pasan a `$derived`. Las frases montadas a trozos («3» + «de» + «10») pasan a variables: en euskara cambia el orden.
- `scripts/i18n.mjs`, dentro de `npm run lint`: claves, repetidas, vacías, variables y plurales.
- Los 4 JSON van en el paquete (unos 24 KB cada uno): el cambio es inmediato y sin conexión.
- `lang` en `<html>` y en cada opción del selector o muestra en otra lengua. El manifiesto de la PWA, que es único, queda en galego.
- Todo lo traducido se apunta en `docs/REVISION_TRADUCCIONES.md` como pendiente de revisión nativa.

### Contenido por idioma

- `src/data/lessons/{gl,es,ca,eu}/`: 30 lecciones con los mismos ids y orden. Filas, dedos y números se comparten en estructura; palabras y frases se escriben para cada lengua, no se traducen.
- Las lecciones de tildes cambian: ca, graves, Ç, diéresis y `l·l`; eu, sin tildes, con TX, TS, TZ, Z y X; gl, tildes, Ñ, LL, NH y CH.
- `src/data/words/{lang}.json`: vocabulario de Palabras mágicas (`id`, palabra, criatura, edad), al menos 20 por idioma.
- Un test recorre los 4 idiomas: cada carácter se puede teclear y solo usa teclas ya enseñadas.
- Van en el paquete (unos 20 KB por idioma). La carga diferida se reserva a audios y gráficos, que es lo que pesa.

## 3. Voz

- `public/audio/{lang}/manifest.json` con voces (`id`, nombre, tipo) y archivos por voz; se adapta `npm run audio`.
- `data/keyNames/{lang}.json`: nombre de cada letra y signo. Sustituye a los `voice.keys.*` de i18n.
- Orden: grabación de la voz elegida → otra grabación del idioma → voz del sistema elegida → otra del sistema del mismo idioma → texto y aviso.
- **Nunca se salta a otro idioma sin que lo elija la persona** (`voiceFallbackLocale`). El aviso es accesible y sale una vez por perfil y sesión.
- La voz guardada que falta no se borra: se usa otra, se avisa y vuelve si reaparece.
- **Solo voces locales** (`localService`), como ahora: las de red envían el texto fuera (RGPD, menores). Reduce aún más la oferta en galego y euskara.
- Selector: lista por idioma y «Escuchar muestra» en cada voz. El tono se desactiva en las grabadas.
- Audios fuera de la precarga de la PWA: se guardan los del idioma del perfil al elegirlo; 4 idiomas completos rondarían 6 MB.

## 4. Ajustes por perfil

- IndexedDB `tecloland` versión 2: almacén nuevo `settings`, con el id del perfil como clave. Aparte de `profiles` para que mover un control no reescriba el progreso ni choque con él. Borrar un perfil borra ambos en una sola transacción.
- `Settings` versión 2, añade: `locale`, `voice {id, source}`, `voicePitch`, `voiceFallbackLocale`, `effectsVolume`, `musicVolume`, `musicOn`, `objectScale`, `gameKeyboardHelp`, `ageLevel`. Se mantienen los actuales.
- `migrateSettings(raw)`: de 1 a 2 sin pérdidas; una versión desconocida o dañada → validación campo a campo.
- `Profile` versión 2: `progress` por idioma (§8, pregunta 2); `keyStats` y recompensas, comunes. `parseProfile` hoy **descarta** lo que no es versión 1: se migra antes de validar.
- `tecloland.settings` (localStorage) queda para la pantalla sin perfil y como copia del último perfil activo: se aplica antes de pintar si IndexedDB tarda más de los 1,5 s actuales.
- Cambio de perfil: se aplican idioma, tema, fuente, tamaño, voz y movimiento, y se vuelve a pintar una sola vez.
- Perfil nuevo: galego (o el idioma elegido en la pantalla previa), sistema para tema y movimiento, voz recomendada.
- Exportar incluye ajustes. «Importar» no está en el encargo y sigue pendiente.
- `ageLevel` guarda un nivel (6-8 / 9-12), nunca la edad ni la fecha.

## 5. Teclado

- Una sola distribución física (`es-ES.json`): ya tiene muertas aguda, grave y diéresis, y `·` en Mayús+3.
- `l·l` = L, Mayús+3, L. Se normalizan `ŀ` y `Ŀ` (U+0140/U+013F) a `l·`. Lección propia en català.
- Los dígrafos son dos pulsaciones; la voz puede decir el dígrafo y después cada tecla.
- Pruebas: cada carácter de los 4 contenidos tiene `keySequence` no vacía.
- Sigue sin admitirse: Option de Mac (@, €) y teclados que no sean el español.

## 6. Juegos

### Base (`src/games/shared/`)

- `GameScene` (sustituye a `BaseScene`): reloj con pausa, capas, cámara, entrada de eventos de sesión.
- `motion.ts` es el único que crea tweens: con movimiento reducido cambia desplazamientos por fundidos. `parallax.ts`, `particles.ts` (pool), `juice.ts`, `mascot.ts` (reposo, celebra, anima, sorpresa, guiño), `assets.ts`.
- `difficulty.ts`: puro, según precisión y ritmo. `narrator.ts`: agrupa y limita `aria-live` (un mensaje cada 4 s como mucho, salvo el final).
- Hoy existe `games/shared.ts`: se mueve dentro de la carpeta para no tener dos `./shared`.
- El canvas sigue `aria-hidden`, sin entrada ni sonido de Phaser. Pausa: botón HTML y Escape; un segundo Escape sale de la zona.
- `GameLook` añade contraste alto, escala de objetos y paleta. La letra va siempre sobre pastilla de alto contraste.
- Teclado, manos y pista de dedo ocultos al jugar, salvo el ajuste de ayuda.
- Con «sin límite de tiempo» (hoy por defecto): nada cae ni se escapa y los rivales de Carrera siguen el ritmo del niño.
- Ruta de respaldo actual: si el dibujo falla, se juega con texto y voz.

### Gráficos (SVG locales, sin texto; presupuesto total < 3 MB)

| Juego | Recursos | Estimado |
| --- | --- | --- |
| Común | mascota (5 estados), partículas, pastillas | 150 KB |
| Globos | cielo en 3 capas, sol, aves, mariposas, 5 globos | 200 KB |
| Carrera | 4 capas, 4 coches, público, semáforo, podio, trofeos | 350 KB |
| Atrapa-letras | 3 escenarios de 3 capas, 3 cestas, criaturas | 400 KB |
| Palabras mágicas | taller, criaturas por piezas reutilizables | 500 KB |

Sonidos y música: sintetizados con WebAudio (0 KB). Se cargan solo los del juego abierto.

### Rendimiento

60 fps objetivo y 30 estables con CPU ×6 (`test:perf`); carga < 3 s; como mucho 150 partículas vivas y 4 capas; la calidad baja sola si la media cae de 40 fps. El límite de `dist` sin audios sigue en 5 MB (hoy 1,64).

## 7. Pruebas

- Vitest: formato y plurales, migraciones y valores dañados, aislamiento entre perfiles, elección de voz y respaldo, contenido de los 4 idiomas, velocidad y rivales, dificultad, narrador, pool.
- Playwright: dos perfiles con idioma y voz distintos, cambio sin recarga, juego completo, sin conexión. Las voces del sistema se simulan.
- Axe: Ajustes, Perfil y juegos en los 4 idiomas × tema claro, alto contraste y 200 %. Con movimiento reducido en C-G.
- Solo con personas: revisión nativa, escucha de voces, NVDA/VoiceOver, Chromebook real.

## 8. Etapas, conflictos y preguntas

La Etapa B se divide en cuatro paradas: **B1** i18n y traducciones · **B2** ajustes por perfil e idioma en el perfil · **B3** voz y teclado · **B4** lecciones por idioma. B4 no figura en ninguna etapa del encargo y el objetivo la exige. El arranque en galego se activa al cerrar B4; hasta entonces sigue en castellano, para no mezclar interfaz gallega con voz y lecciones en castellano. C-J siguen el encargo.

Reglas y decisiones actuales que cambian (se actualizan `CLAUDE.md` y `ESTADO.md` en su etapa):

- «Tecla objetivo: siempre voz + teclado en pantalla» → en los juegos, voz + el mundo del juego.
- «Textos en español (`es.json`)» → cuatro idiomas.
- «Sin pedir la edad» → nivel opcional. «Borrar perfiles no toca los ajustes» → sí los borra.
- Escape salía de la zona → primero pausa.
- En Carrera un error resta algo de ritmo: se aplica como impulso que no se gana, nunca hacia atrás.

Riesgos: con 0 audios grabados, el galego por defecto mostrará a menudo el aviso «sin voz»; las traducciones, sobre todo las de euskara, necesitan un hablante nativo antes de publicar; dibujar 20 criaturas por piezas es el trabajo más largo.

Preguntas:

1. **Perfiles que ya existen:** ¿siguen en castellano (propuesta) o pasan a galego?
2. **Progreso:** ¿separado por idioma, con el actual en castellano (propuesta), o común? Común es más sencillo, pero da por hechas lecciones de palabras nunca escritas.
3. **Audios en galego y euskara:** ¿los vas a aportar, o se cierra con voz del sistema y aviso (propuesta) y se añaden después?
