# Encargo 13 – Lecciones y voz por idioma, desbloqueo por perfil, pruebas de velocidad y deslizador de texto

> Uso: pega primero el **Prompt 0**. Después, una etapa por sesión con `/etapa <id>` (o pegando su bloque), y `/clear` entre etapas.
> Este archivo va en `docs/ENCARGO-13.md`; cada etapa lee solo su sección.

## Decisiones que mandan (anulan `docs/PLAN-12.md` §0 donde choquen)

- **Las lecciones y el vocabulario pasan a estar en el idioma elegido** (gl, es, ca, eu). Deja de valer «solo se traduce la interfaz».
- **La voz habla en el idioma elegido.** Se elimina `VOICE_LOCALE` fijo. Si el dispositivo no tiene voz local de ese idioma, se avisa y se explica cómo descargarla.
- Los perfiles existentes conservan su progreso (ya separado por idioma).
- Sin dependencias nuevas, sin servidor, solo voces `localService` (RGPD, menores).

---

## Prompt 0 – Plan (pegar tal cual)

```
Lee docs/ESTADO.md y docs/ENCARGO-13.md (solo «Decisiones» y la lista de etapas).
No codifiques. Escribe docs/PLAN-13.md (máx. 120 líneas) con: archivos a crear/tocar por etapa,
cambios de esquema (perfil y ajustes) y su migración, riesgos, y las preguntas abiertas de cada etapa
con tu propuesta por defecto. Actualiza «Siguiente acción» de ESTADO.md a «Etapa A de PLAN-13».
Responde solo con las preguntas abiertas (máx. 8 líneas) y PARA.
```

---

## Etapa A – Tamaño del texto con deslizador

- Sustituye en `ui/screens/Settings.svelte` el `OptionGroup` de `textScale` por `RangeField`.
- `core/settings/model.ts`: `textScale` sale de `SETTING_OPTIONS` y pasa a `SETTING_RANGES` (propuesta: 1–2, paso 0,05). `parseSettings` acepta los valores antiguos (1, 1,25, 1,5, 2) sin migración extra; lo fuera de rango se ajusta.
- Vista previa en vivo (ya la da `--text-scale`). Valor anunciado en %, foco visible, ≥ 44 px, flechas/Inicio/Fin.
- Elimina las claves i18n `settings.textScale.*` que ya no se usen (los 4 JSON) y adapta `settings.test.ts` / `applySettings.test.ts`.

## Etapa B – Desbloquear todas las lecciones por perfil

- `Profile` gana `unlockedAll: boolean` (por defecto `false`; `parseProfile` lo tolera ausente). Vale para todos los idiomas.
- `core/lessons/progress.ts`: `isUnlocked(lesson, progress, unlockedAll = false)`; `nextLesson` igual. Revisa todos los usos (`Grep isUnlocked`), incluidos juegos si dependen del desbloqueo.
- `ui/screens/Profile.svelte`: botón «Desbloquear todas las lecciones» dentro del perfil activo, con `Dialog` de confirmación; si ya está desbloqueado, botón «Volver al orden normal». Aviso por `role="status"` cuando esté guardado (`profiles.saved()`).
- No marca lecciones como completadas ni da estrellas.
- Textos nuevos en los 4 JSON y en `docs/REVISION_TRADUCCIONES.md`. Tests: modelo, progreso y un e2e corto.

## Etapa C1 – Lecciones por idioma: infraestructura

- Mueve `src/data/lessons/*.json` a `src/data/lessons/es/`. `catalog.ts` carga por idioma (`import.meta.glob` de las 4 carpetas) y expone `lessonsFor(locale)`; `library.ts` (`allLessons`, `findLesson`) usa el idioma activo. Si a un idioma le falta una lección, se usa la de `es` con `lang="es"`.
- Mismo esquema por idioma: `src/data/words/{lang}.json` y `core/words/words.ts` por idioma.
- Mismos ids y orden en los 4 idiomas; test que lo compruebe y que valide cada JSON con `parseLesson`.
- `lang` correcto en palabras y frases mostradas. Revisa `introKey` (`voice.lessons.*`): debe salir en el idioma activo.
- Sin contenido nuevo todavía: gl/ca/eu pueden ser copia provisional de `es` marcada en ESTADO.

## Etapa C2 – Contenido de lecciones (una lengua por sesión: `/etapa C2 gl`, luego `ca`, luego `eu`)

- Escribe las 30 lecciones y el vocabulario de esa lengua según `docs/PLAN-12.md` §2 «Contenido por idioma» (estructura de filas/dedos común; palabras y frases propias, no traducidas; tildes y grafías de cada lengua).
- Palabras adecuadas para 6–12 años. Apunta todo en `REVISION_TRADUCCIONES.md` como pendiente de revisión nativa.
- Solo test de catálogo y palabras de esa lengua.

## Etapa D – Voz en el idioma elegido

- Quita `VOICE_LOCALE` fijo (`i18n/locale.ts`, `missingNotice.ts`, `speechEngine.ts`, `messages.ts`, `VoiceMessage.spoken`). La voz recomendada es una `localService` del idioma activo; los audios grabados (`public/audio/es/`) solo se usan en castellano.
- Nombres de teclas y mensajes hablados (`KEY_GROUPS`, `keyMessage`, feedback) en el idioma activo.
- Si no hay ninguna voz local del idioma: `Dialog` amable (una vez por perfil e idioma, y al cambiar de idioma) que explica cómo descargarla según el sistema (Windows, macOS, ChromeOS, Android, iOS; detección por `navigator.userAgent`, con «otros» genérico), botón «Ya la he instalado, comprobar» (relee voces con `subscribeDeviceVoices`) y «Seguir sin voz» (texto + `aria-live`). Enlace al ajuste de voz.
- `VoiceField`: por defecto muestra primero las voces del idioma activo.
- Tests de `service`, `engines` y `messages` adaptados; prueba de la ausencia de voz con un motor falso.

## Etapa E1 – Pruebas de velocidad: núcleo (sin UI)

- Nuevo `src/core/speedTest/` (puro, < 200 líneas por módulo):
  - Textos por idioma en `src/data/speedTests/{lang}.json` (≥ 10 por idioma, en 2 niveles de edad, `ageLevel`).
  - Escritura libre: los errores no bloquean; Retroceso permitido (decidir en el plan).
  - `compare(original, typed)`: alineación por distancia de edición para que un carácter de menos no cuente todo lo siguiente como error; devuelve segmentos (correcto / sustituido / sobrante / falta).
  - Resultado: errores, % de errores, % de acierto, ppm (palabra = 5 caracteres) y ppm netas, cpm, tiempo. El reloj empieza en la primera pulsación.
  - Duración: hasta terminar el texto o límite opcional (1/2/3 min); respeta `noTimeLimits`.
- Tests unitarios exhaustivos de `compare` y métricas (tildes, Ñ, mayúsculas, espacios dobles, texto vacío).

## Etapa E2 – Pruebas de velocidad: pantalla

- Ruta `speedTest` en `router.ts`, `NAV_ROUTES` y `ui/screens/index.ts`; acceso también desde Lecciones.
- Durante la prueba **solo se ve el texto a escribir** (sin `Keyboard`, `Hands` ni `FingerHint`), con el carácter actual resaltado. Usa `core/input` (Ñ, teclas muertas).
- **La voz no repite pulsaciones ni da feedback por tecla.** Sí puede decir instrucciones al empezar y el resumen al final. Con lector de pantalla, nada de `aria-live` por tecla; solo inicio, fin y resumen.
- Al terminar, pantalla de resultados: texto original completo, texto escrito con errores marcados (no solo por color: subrayado/tachado + descripción accesible), nº de errores, % de errores y de acierto, y velocidad. Tono positivo, sin «fracaso»; botón «Repetir» y «Otro texto».
- Guarda en el perfil la mejor marca por idioma (no afecta al desbloqueo ni a estrellas, salvo que el plan diga otra cosa).
- e2e: hacer una prueba completa con errores y comprobar los resultados; a11y de la pantalla.

## Etapa F – Cierre

- `npm run typecheck`, `lint`, tests afectados y `test:a11y --workers=4`.
- Actualiza `docs/ESTADO.md`, `docs/MANUAL.md` (desbloquear, pruebas, voces) y `REVISION_TRADUCCIONES.md`. Lista lo no probado (NVDA, voces reales por idioma, Chromebook).
