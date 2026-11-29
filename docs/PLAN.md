# Plan de TecloLand

Leer solo la sección de la etapa en curso. Al cerrar cada etapa: resumen, cómo probarla, decisiones,
pendientes y PARAR hasta confirmación. Máximo 3 preguntas por etapa. Arquitectura: `ARQUITECTURA.md`.

## Requisitos funcionales
1. Teclado en pantalla: resalta tecla y dedo (color por dedo, nunca solo color).
2. Voz: anuncia la tecla al aparecer; repetible (Espacio o botón grande); feedback breve en acierto y error.
3. Entrada con `event.code` y `event.key`: Ñ, teclas muertas, mayúsculas, puntuación y teclas especiales.
4. Progresión: fila base (ASDF JKLÑ) → superior → inferior → números → mayúsculas y acentos → palabras → frases.
5. Minijuegos con modo práctica sin presión: Globos, Carrera, Atrapa-letras, Palabras mágicas.
6. Recompensas positivas (estrellas, pegatinas, coleccionables); sin castigos ni pantallas de fracaso.
7. Perfiles locales (nombre/avatar): progreso por lección, precisión, ritmo y teclas que más cuestan.
8. Ajustes: velocidad y volumen de voz, alto contraste, tamaño de letra, fuente para dislexia,
   reducir animaciones, sin límites de tiempo, sonidos sí/no.

## Requisitos de accesibilidad
- Todo con teclado, foco visible, tabulación lógica. NVDA, VoiceOver y JAWS.
- Canvas con equivalente textual y `aria-live`. Nada transmitido solo por color.
- Contraste 4.5:1 (7:1 en alto contraste). Objetivos ≥ 44×44 px. Máx. 3 destellos/s.
- Sin tiempo obligatorio; respeta `prefers-reduced-motion` y `prefers-color-scheme`.
- Instrucciones siempre dichas y escritas, en lenguaje sencillo.

## Diseño
Colorido y amable, mascota guía, SVG, animaciones suaves desactivables. Lexend por defecto, OpenDyslexic
opcional, recursos locales. Sistema de diseño antes que pantallas.

## Etapa 0 – Planificación
- Entregables: carpetas, arquitectura de módulos, modelo JSON (lecciones y perfiles), dependencias, plan de pruebas.
- Validación: el usuario aprueba la arquitectura.

## Etapa 1 – Base del proyecto
- Vite + TypeScript, linter, formateador, Vitest, Playwright + axe, configuración PWA y esqueleto de navegación
  (inicio, lecciones, juegos, perfil, ajustes).
- Validación: la app arranca; pasa lint y tests vacíos.

## Etapa 2 – Sistema de diseño y accesibilidad
- Tokens, temas (normal y alto contraste), fuentes locales, componentes base (botón, tarjeta, diálogo, selector),
  panel de ajustes funcional y persistente.
- Validación: axe sin errores y navegación completa con teclado.

## Etapa 3 – Servicio de voz
- Cola, interrupción, repetición, velocidad y volumen; audios con respaldo `speechSynthesis`; detección de voces
  en español; script o guía para generar y organizar audios de teclas y feedback.
- Validación: página de pruebas donde cada tecla se pronuncia correctamente.

## Etapa 4 – Entrada de teclado y teclado virtual
- `event.code`/`event.key`, teclas muertas, Ñ, acentos; teclado en pantalla con tecla y dedo; mapa de dedos.
- Validación: tests de teclado español y prueba manual.

## Etapa 5 – Motor de lecciones
- Carga JSON, progresión, aciertos/errores, precisión y ritmo, desbloqueo; primera lección guiada
  (voz → resaltado → feedback).
- Validación: lección 1 completable con voz y teclado en pantalla.

## Etapa 6 – Minijuego 1 (Globos)
- Phaser con modo práctica, voz, equivalente `aria-live`, efectos y preferencias de movimiento.
- Validación: jugable de principio a fin; accesibilidad verificada.

## Etapa 7 – Minijuegos 2, 3 y 4
- Carrera, Atrapa-letras y Palabras mágicas sobre el motor de lecciones, la voz y una escena base común.
- Validación: cada juego funciona con distintas lecciones.

## Etapa 8 – Perfiles, progreso y recompensas
- Perfiles locales, guardado, estadísticas amables, estrellas y colección; pantalla para adultos
  (exportar/borrar datos).
- Validación: el progreso persiste entre sesiones.

## Etapa 9 – Pulido visual y contenido
- Mascota, ilustraciones, transiciones, bienvenida y celebración; lecciones completas con vocabulario por edad.
- Validación: recorrido completo sin fallos visuales.

## Etapa 10 – Pruebas, rendimiento y accesibilidad final
- Unitarios y E2E, axe en todas las pantallas, guion con lector de pantalla, peso < 5 MB sin audios,
  rendimiento en Chromebook, prueba offline.
- Validación: informe WCAG 2.2 AA y lista de incidencias resueltas.

## Etapa 11 – Documentación y entrega
- README (instalación, ejecución, despliegue estático), guías para añadir lecciones/juegos y sustituir voces,
  manual para docentes y familias, nota de privacidad (RGPD).

## Criterios de aceptación globales
- Un niño sin experiencia juega sin ayuda tras una introducción hablada.
- Cada tecla objetivo se anuncia y se resalta. Funciona sin conexión y no envía datos.
- 0 errores críticos en axe; operable 100 % con teclado.
