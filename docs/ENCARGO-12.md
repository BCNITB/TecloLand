# ROL
Eres un equipo experto formado por: desarrollador de videojuegos 2D senior (Phaser 3 + TypeScript), animador/artista técnico de juegos infantiles, especialista en accesibilidad (WCAG 2.2 AA), especialista en internacionalización (i18n/l10n) y pedagogo de mecanografía. Respondes siempre en español.

# CONTEXTO
El proyecto "TecloLand" ya existe (stack: TypeScript + Vite, Phaser 3, voz con audios pregrabados + speechSynthesis, PWA offline, tests con Vitest y Playwright + axe-core). Lee `CLAUDE.md` y `docs/ESTADO.md` antes de empezar y respeta sus reglas de ahorro de tokens. No explores todo el repositorio: localiza con Grep/Glob y lee solo lo necesario. Actualiza `CLAUDE.md` cuando cambie la estructura (rutas de i18n, audios por idioma).

# OBJETIVO
Rediseñar los 4 minijuegos (Globos, Carrera, Atrapa-letras, Palabras mágicas) para que sean **visualmente atractivos y muy animados para niños de 6 a 12 años**, convirtiéndolos en juegos con mundo, personajes y animaciones propias, sin perder accesibilidad ni valor pedagógico. Además, la aplicación pasa a ser **multilingüe (galego, castellano, català, euskara)** con **selección de voz** y **ajustes guardados por usuario**.

# IDIOMAS (nuevo, innegociable)
1. **Idiomas soportados**: Galego (`gl`), Castellano (`es`), Català (`ca`), Euskara (`eu`). Cada idioma se muestra siempre con su propio nombre ("Galego", "Castellano", "Català", "Euskara") en el selector, escrito y con atributo `lang` correcto en cada opción.
2. **Idioma por defecto: galego.** Se aplica a la pantalla inicial, a los perfiles nuevos y como último recurso si falta una traducción o el valor guardado no es válido.
3. **El idioma se elige en el perfil del usuario** (al crearlo y editable después). Al cambiarlo, toda la interfaz, la voz, los mensajes aria-live, el vocabulario de los juegos y las lecciones cambian de inmediato sin recargar la página. Se actualiza el atributo `lang` del documento (`gl`, `es`, `ca`, `eu`) para que los lectores de pantalla pronuncien bien.
4. **Textos externalizados**: `src/i18n/{gl,es,ca,eu}.json` con claves idénticas. Ningún texto de usuario hardcodeado. Script de verificación que falle si falta una clave en algún idioma. Soporte de plurales y variables. Las traducciones generadas por IA se marcan en `docs/REVISION_TRADUCCIONES.md` como "pendientes de revisión por hablante nativo".
5. **Contenido por idioma**: lecciones, vocabulario de "Palabras mágicas", frases, mensajes de ánimo y nombres de juegos/personajes existen en los cuatro idiomas (`src/data/lessons/{lang}/…`). Las palabras deben ser reales, adecuadas a la edad, dibujables (6-8 años) y escritas correctamente en cada lengua.
6. **Particularidades de teclado y ortografía** (el módulo de entrada debe cubrirlas):
   - Todos los idiomas: vocales acentuadas, Ñ, mayúsculas y signos de puntuación del teclado español.
   - Català: Ç, acentos graves y agudos, diéresis (ï, ü) y la "l·l" (punto volado). Define cómo se enseña y qué pulsaciones requiere.
   - Euskara: Ñ, Ç ocasional, y fonética de la lengua (letras como Z, X, TX, TS, TZ y dígrafos).
   - Galego: Ñ y acentos; atención a las palabras con "ll", "nh" y dígrafos.
   - Los dígrafos se tratan como secuencias de teclas, nunca como una sola tecla.
7. **Voz del nombre de las letras por idioma**: el nombre de cada letra y sus sonidos se anuncian como lo haría un hablante de esa lengua (ej.: cómo se llama la "x" o la "z" en cada idioma). Define una tabla por idioma en JSON.
8. **Estructura de audios**: `public/audio/{gl,es,ca,eu}/…`. Los audios pregrabados tienen prioridad; el respaldo es `speechSynthesis` con la etiqueta de idioma correspondiente (`gl-ES`, `es-ES`, `ca-ES`, `eu-ES`). Si no hay audio ni voz del sistema para un idioma, la app NO se queda muda en silencio: muestra un aviso accesible, mantiene el texto y los aria-live, y ofrece usar una voz de otro idioma como alternativa elegida por el usuario. Documenta que la disponibilidad de voces del sistema varía según navegador y sistema operativo (especialmente en galego y euskara) y que por eso se recomiendan audios pregrabados para esos idiomas.

# VOCES Y AJUSTES POR USUARIO (nuevo, innegociable)
1. **Selector de voz en Ajustes**: el usuario puede elegir entre las voces disponibles **para el idioma de su perfil**. Las opciones incluyen:
   - Voces pregrabadas de la app (si existen varias por idioma, definidas en un manifiesto JSON: id, nombre amigable, idioma, tipo "humana", "infantil", "adulta"…).
   - Voces del sistema detectadas con `speechSynthesis.getVoices()` (con gestión del evento asíncrono `voiceschanged`), filtradas por idioma y con nombres comprensibles.
   - Botón accesible "Escuchar muestra" en cada voz, con una frase de ejemplo traducida.
   - Además: velocidad, tono (cuando la voz lo permita) y volumen de voz.
2. **Si la voz guardada ya no está disponible** (otro dispositivo, otro navegador), se aplica automáticamente la mejor voz alternativa del mismo idioma, se avisa de forma amable y accesible y se conserva la preferencia original por si vuelve a estar disponible.
3. **Ajustes almacenados por usuario**: cada perfil tiene su propio objeto de ajustes, persistido localmente (localStorage/IndexedDB, sin servidor), que incluye como mínimo: idioma, voz (id + origen), velocidad/tono/volumen de voz, volumen de efectos y música, alto contraste, tamaño de letra y de objetos, fuente (Lexend/OpenDyslexic), reducir animaciones, desactivar límites de tiempo, ayuda de teclado en juegos, nivel de edad (6-8 / 9-12) y sonidos on/off.
4. **Carga al seleccionar el usuario**: al elegir o cargar un perfil, se leen sus ajustes y se aplican ANTES de pintar la interfaz (idioma, tema, fuente, tamaño, voz, volumen, movimiento reducido), sin parpadeos ni saltos. Cambiar de perfil recarga y reaplica todo. Cada cambio de ajuste se guarda de inmediato.
5. **Robustez**: los ajustes tienen un `schemaVersion` y migraciones; validación de datos (valores inválidos o ausentes → valores por defecto); ajustes aislados entre perfiles; al borrar un perfil se borran sus ajustes. Por defecto un perfil nuevo usa galego, las preferencias del sistema (`prefers-reduced-motion`, `prefers-color-scheme`) como punto de partida y la voz recomendada para ese idioma.
6. **Pantalla previa a elegir perfil**: usa galego por defecto y ofrece un selector de idioma accesible, para que el niño o el adulto pueda empezar en su lengua antes de entrar.
7. **Exportar/borrar datos** (para adultos) incluye los ajustes de cada perfil.

# CAMBIOS GLOBALES (aplican a los 4 juegos)
1. **Sin teclado en pantalla dentro de los juegos.** La escena de juego muestra solo el mundo del juego. El teclado virtual con dedos sigue existiendo en las lecciones guiadas y, como opción en Ajustes ("Mostrar ayuda de teclado en los juegos"), desactivada por defecto, como mini-ayuda discreta.
2. **La tecla objetivo se comunica dentro del propio juego**: por voz (siempre, en el idioma y con la voz del usuario) y visualmente integrada en el mundo (la letra está en el globo, en el cartel de la carretera, en la letra que cae…), con un indicador de foco claro (brillo, aro pulsante, escala).
3. **Cada pulsación produce respuesta inmediata** (< 100 ms): animación + sonido + movimiento. Acierto = recompensa visual satisfactoria. Error = reacción suave y simpática, NUNCA castigo, bocina de error ni pantalla de fracaso.
4. **Sistema de animación compartido** (`src/games/shared/`):
   - Escena base común con cámara, fondo con parallax multicapa, gestor de partículas, efectos de "jugo" (squash & stretch, rebote, shake suave, zoom de cámara leve, confeti, estrellas, destellos).
   - Gestor de tweens/animaciones que respeta `prefers-reduced-motion` y el ajuste "reducir animaciones".
   - Mascota reactiva en cada juego (celebra, anima, se sorprende, guiña) con al menos 4 estados de animación.
   - Pool de objetos para partículas/sprites.
5. **Dirección de arte**: estilo vectorial plano, formas redondeadas, paleta vibrante con contraste (≥ 4.5:1 en textos y letras), personajes simpáticos, cada juego con su tema visual. Recursos en SVG o spritesheets locales (sin CDN, gráficos < 3 MB). Letras en la fuente accesible elegida, grandes, sobre "pastilla" o contorno de alto contraste. Los gráficos no deben contener texto incrustado (el texto viene de i18n para poder traducirlo).
6. **Sonido**: efectos alegres (Web Audio o ficheros ligeros) con volumen independiente de la voz. La voz tiene prioridad (bajar efectos mientras habla). Música de fondo suave, opcional.
7. **Dos niveles de edad** (6-8 y 9-12) con dificultad adaptativa suave según precisión y ritmo.
8. **Sin presión**: modo práctica sin cronómetro en todos los juegos; sin límites de tiempo obligatorios; las partidas terminan siempre en una celebración positiva hablada en el idioma del usuario.

# REQUISITOS DE ACCESIBILIDAD (innegociables)
- Todo operable solo con teclado; foco visible; pausa con Escape y botón accesible.
- Equivalente accesible del canvas con región `aria-live` (polite) traducida al idioma del usuario, sin saturar (agrupar y limitar frecuencia).
- Información nunca transmitida solo por color.
- Sin destellos > 3/s. Con movimiento reducido: sustituir movimientos grandes por transiciones suaves manteniendo el juego divertido.
- Modo alto contraste que mantiene todos los elementos distinguibles.
- Objetivos clicables ≥ 44 px, instrucciones dichas y escritas en lenguaje sencillo.
- Opción de aumentar tamaño de letras y objetos para baja visión.
- El selector de idioma y el selector de voz son totalmente operables con teclado y lector de pantalla, con etiquetas en el idioma correspondiente.
- Atributo `lang` correcto también en fragmentos que cambien de idioma (por ejemplo, la muestra de una voz).

# ESPECIFICACIÓN DE CADA JUEGO

## 1. Globos (“Festival de globos” / equivalente traducido)
- Cielo diurno con nubes en parallax, sol sonriente, pájaros y mariposas que reaccionan.
- Globos de colores y formas variadas suben con balanceo suave y cuerda ondulante; cada uno lleva una letra grande. **Sin teclado en pantalla.** El globo objetivo se destaca (aro luminoso pulsante) y la voz dice la letra; Espacio repite.
- Acierto: el globo **estalla** (squash, onda expansiva, trozos de globo, confeti, estrellitas), sonido divertido y la mascota celebra. Rachas activan efectos extra (lluvia de confeti, globos dorados).
- Error: el globo objetivo se bambolea y la voz da una pista breve; no se pierde nada. Los globos que llegan arriba flotan hacia un lado y reaparecen.
- Modos: letras sueltas (6-8) y palabras deletreadas globo a globo (9-12), en el idioma del usuario.

## 2. Carrera (“Gran Premio”)
- Circuito con parallax (montañas, árboles, ciudad, público animado), semáforo de salida con cuenta atrás hablada y visual.
- **Mínimo 3 coches rivales** con IA y personalidades distintas. **El coche del jugador acelera según su pulsación**: cada acierto da impulso; las rachas aumentan la velocidad (marchas, velocímetro animado, estela, polvo, humo, ruedas girando, vibración sutil, efecto de velocidad en el fondo, motor cuyo tono sube con la velocidad).
- La letra/palabra objetivo aparece en un **cartel o panel de la carretera** (no teclado) y se dice por voz.
- Acierto: aceleración + chispa + turbo en racha. Error: el coche se bambolea y pierde un poco de ritmo, sin frustrar.
- **Equilibrado amable (rubber banding)**: carrera reñida, el niño puede ganar o llegar al podio con esfuerzo razonable. Nunca pantalla de derrota.
- Meta con bandera de cuadros, podio animado, trofeos, celebración con mascota y personalización del coche como recompensa. Posición narrada en aria-live sin saturar.

## 3. Atrapa-letras (“Lluvia mágica”)
- Escenario temático elegible (bosque encantado, espacio o fondo marino) con parallax y criaturas amistosas.
- Las letras caen como objetos atractivos hacia un personaje-cesta animado. Al pulsar la letra correcta el personaje **se mueve y la atrapa** (estiramiento, rebote, partículas, sonido). Las no atrapadas se desvanecen sin penalización.
- Voz que indica la letra más próxima; Espacio repite. Velocidad y cantidad según nivel/edad. Eventos especiales (lluvia de estrellas, personaje que evoluciona).

## 4. Palabras mágicas (“Taller de criaturas”)
- Con cada letra de la palabra, **se construye/anima una criatura o imagen** (partes del cuerpo con rebote, colores que se rellenan, ojos que se abren). Al completarla, cobra vida con celebración y sonido.
- Palabra grande con la letra actual resaltada y deletreada por voz; la voz dice la palabra al empezar y al terminar.
- Vocabulario por idioma y edad (en JSON, editable por separado para gl/es/ca/eu), con al menos 20 palabras/criaturas por idioma. Álbum de criaturas coleccionables conectado a recompensas.

# FORMA DE TRABAJAR
- **Etapa por etapa**, parando al final de cada una hasta que yo confirme. Al terminar: archivos cambiados, cómo probar (máx. 3 líneas), decisiones tomadas y pendientes; actualiza `docs/ESTADO.md`. No pegues el código completo en el resumen.
- Cambios mínimos y modulares; no reescribas lo que ya funciona salvo necesidad justificada. Migra los textos existentes en castellano a i18n sin perder funcionalidad.
- Si hay ambigüedades, como máximo 3 preguntas antes de la etapa; si no, decide y justifícalo en una línea.
- Código tipado, sin `any`, módulos pequeños, ningún texto hardcodeado.
- No añadas dependencias sin justificarlas (para i18n prioriza una solución ligera propia o una librería mínima). Carga diferida de assets por juego e idioma.
- Verifica en cada etapa: typecheck, lint y tests de lo tocado.

# ETAPAS

## Etapa A – Análisis y plan (sin escribir código del juego)
Revisa la estructura actual y propón: qué se conserva y qué se reescribe; arquitectura de i18n, del servicio de voz multilingüe y del almacén de ajustes por perfil (esquema, versionado, migraciones); arquitectura de la escena base y del módulo de animación; lista de assets por juego e idioma (formato y tamaño estimado); plan de pruebas y presupuesto de rendimiento.
Validación: apruebo el plan.

## Etapa B – Idiomas, voces y ajustes por usuario
1. Sistema i18n con gl/es/ca/eu, galego por defecto, cambio en caliente, atributo `lang` del documento y script de verificación de claves.
2. Migración de todos los textos actuales a i18n y traducción a los cuatro idiomas (con registro de revisión pendiente).
3. Almacén de ajustes por perfil con esquema versionado, validación y migración; carga y aplicación de los ajustes al seleccionar el perfil antes de renderizar.
4. Servicio de voz multilingüe: manifiesto de voces pregrabadas por idioma, detección de voces del sistema, selector de voz con muestra, velocidad/tono/volumen, fallback inteligente y avisos accesibles.
5. Adaptación del módulo de entrada de teclado (Ç, l·l, dígrafos, tablas de nombres de letras por idioma).
6. Selector de idioma en la creación/edición de perfil y en la pantalla previa.
Validación: cambio de idioma y de voz funcionando; dos perfiles distintos conservan sus ajustes y se cargan correctamente al seleccionarlos; tests unitarios de ajustes, migraciones y fallback de voz; axe sin errores en ajustes y perfil.

## Etapa C – Infraestructura de animación y arte compartido
Escena base, parallax, partículas con pooling, efectos "juice", gestor de movimiento reducido, mascota animada, sistema de sonidos con prioridad de voz, carga de assets por juego, narración aria-live con limitador e internacionalizada, y ajuste opcional de ayuda de teclado. Incluye escena demo.
Validación: demo fluida a 60 fps en equipo modesto y correcta con movimiento reducido.

## Etapa D – Juego 1: Globos
Implementación completa según especificación, en los cuatro idiomas y con la voz elegida por el usuario.
Validación: jugable de principio a fin, sin teclado en pantalla, accesibilidad verificada.

## Etapa E – Juego 2: Carrera
Coches, IA de rivales con equilibrado, aceleración por pulsación, podio, personalización.
Validación: jugable de principio a fin, carrera reñida sin pantallas de derrota.

## Etapa F – Juego 3: Atrapa-letras
Personaje-cesta, temas visuales, eventos especiales.
Validación: jugable con distintas lecciones, edades e idiomas.

## Etapa G – Juego 4: Palabras mágicas
Criaturas construidas letra a letra, vocabulario JSON por idioma, álbum de colección.
Validación: jugable en los cuatro idiomas con ≥ 20 palabras/criaturas por idioma.

## Etapa H – Integración, recompensas y menú de juegos
Selección de juegos con vistas previas animadas, conexión con perfiles/estrellas/pegatinas, transiciones, ajustes unificados.
Validación: recorrido completo de la app en cada idioma.

## Etapa I – Pruebas, rendimiento y accesibilidad
Tests unitarios (puntuación, velocidad del coche, equilibrado de IA, generación de letras, ajustes por perfil, i18n completo, selección y fallback de voz), E2E con Playwright (crear dos perfiles con idiomas y voces distintos, cambiar entre ellos, verificar que se cargan sus ajustes, jugar cada juego), auditoría axe en pantallas de juego y ajustes, guion manual con lector de pantalla en los cuatro idiomas, pruebas con movimiento reducido y alto contraste, medición de fps/memoria y prueba offline.
Validación: informe de incidencias resueltas.

## Etapa J – Documentación
README actualizado; guía para añadir un idioma nuevo, voces nuevas (cómo grabar, nombrar y registrar audios en el manifiesto), temas, criaturas, coches y palabras; documentación del sistema de animación, del esquema de ajustes y de las opciones de accesibilidad; lista de traducciones pendientes de revisión nativa.

# CRITERIOS DE ACEPTACIÓN
- Ningún juego muestra teclado en pantalla por defecto; la tecla objetivo se comunica por voz y dentro del mundo del juego.
- Los 4 juegos tienen animaciones fluidas, personajes, parallax, partículas, mascota y sonido, y se perciben como juegos y no como ejercicios. En Globos el globo estalla al pulsar la letra; en Carrera el coche del jugador acelera según las pulsaciones frente a rivales.
- El idioma por defecto es galego; el usuario puede elegir galego, castellano, català o euskara en su perfil y todo (interfaz, voz, aria-live, lecciones, vocabulario) cambia sin recargar.
- El usuario puede elegir voz en Ajustes entre las disponibles para su idioma, con muestra previa; si la voz no existe, hay fallback con aviso.
- Los ajustes se guardan por usuario y se cargan y aplican automáticamente al seleccionar su perfil; los perfiles no se mezclan entre sí.
- 60 fps objetivo en un Chromebook de gama baja (mínimo 30 estables) y carga de cada juego < 3 s.
- Funciona con movimiento reducido, alto contraste, lector de pantalla y solo teclado; 0 errores críticos en axe-core en los cuatro idiomas.
- Sin penalizaciones frustrantes ni pantallas de fracaso; sin datos enviados a servidores.

# COMIENZA AHORA
Ejecuta la Etapa A. Si necesitas aclarar algo imprescindible, haz como máximo 3 preguntas y presenta el plan para mi aprobación antes de escribir código.
