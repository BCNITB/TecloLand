# Revisión de traducciones

`gl.json`, `ca.json` y `eu.json` son traducciones generadas por IA a partir de `es.json` (2026-11-29 y 30). **Ninguna está revisada por un hablante nativo.**

| Idioma | Archivo | Estado | Revisado por / fecha |
| --- | --- | --- | --- |
| Galego | `src/i18n/gl.json` | Pendiente de revisión por hablante nativo | – |
| Català | `src/i18n/ca.json` | Pendiente de revisión por hablante nativo | – |
| Euskara | `src/i18n/eu.json` | Pendiente de revisión por hablante nativo | – |

Al revisar: corregir el JSON, ejecutar `npm run i18n` y anotar aquí nombre y fecha. Las claves nuevas vuelven a poner el idioma como pendiente.

## Contenido de las lecciones

| Idioma | Archivos | Estado | Revisado por / fecha |
| --- | --- | --- | --- |
| Galego | `src/data/lessons/gl/` (30), `src/data/words/gl.json` (27 palabras) | Escrito por IA (1-12-2026), pendiente de revisión por hablante nativo | – |
| Català | `src/data/lessons/ca/` (30), `src/data/words/ca.json` (27 palabras) | Escrito por IA (1-12-2026), pendiente de revisión por hablante nativo | – |
| Euskara | `src/data/lessons/eu/` (30), `src/data/words/eu.json` (32 palabras) | Escrito por IA (1-12-2026), pendiente de revisión por hablante nativo | – |

| Textos de velocidad (los 3) | `src/data/speedTests/{gl,ca,eu}.json` (10 textos cada uno) | Escrito por IA (plan 13, E1), pendiente de revisión por hablante nativo (eu, el menos seguro) | – |

No publicar una lengua sin esa revisión. **Galego, mirar**: «galla», «gala» y «alga» (lección 6, solo con la A; ninguna palabra lleva H hasta «hedra», lección 8), «amorodo» (fresa), «bufo» (búho; la criatura se llama igual), «can», «zume», «dinosauro», «pingüín», «cogomelo», «Ézaro», «Muxía» y «Cíes» (lección 24). Norma elegida: sin ¿ ni ¡ (lección 30 enseña solo ? y !, y su introducción lo dice). K, W e Y, que no son del alfabeto gallego, se enseñan sueltas; la K y la W salen en «kiwi», y la J y la Y en ninguna palabra. Textos cambiados: `lessons.phrases29.title` y `voice.lessons.phrases30-intro`.

**Català, mirar**: «falla», «gala» y «heura» (lecciones 5 a 8, con pocas letras; ninguna palabra lleva H hasta «heura», lección 8), «guineu» (o «guilla»), «mussol», «ratpenat», «bolet», «Bereno», «bassals». Variedad central («meu», «Juguem»). Norma elegida: sin ¿ ni ¡ y apóstrofo recto, el del teclado. La Ñ se enseña suelta; la K y la W, solo en «kiwi»; la Y, en NY. Textos cambiados: `lessons.caps22/23/24.title`, `lessons.phrases29.title`, `voice.lessons.caps22/23/24-intro` y `voice.lessons.phrases29/30-intro`.

**Euskara, mirar (toda la lista, es la menos segura)**: «jaka», «saka», «aska», «jakak», «aldaka», «adaska», «alga», «haga» y «hala» (lecciones 4 a 6, con pocas letras), «apo», «muxu», «kutxa», «xaboi», «dortoka», «saguzar», «herensuge», «udaberri»; las frases de las lecciones 28 a 30 («Trena 9etan iristen da.», «Euria egiten badu, putzuetan jolastuko gara.», «Ba al dakizu baleek abesten dutela?»). Norma elegida: batua; palabras sueltas sin artículo («katu», aunque la criatura se llame «Katua») y, en las frases, declinadas («katua», «baleek» dan la misma criatura); sin tildes ni Ñ en palabras. La Ñ, Q, W, C, V e Y se enseñan sueltas (la W sale en «kiwi», la C no sale en palabras). Lecciones 22 a 24: tx y x; ts, tz, s y z; nombres con ellas («Getxo», «Zarautz», «Altsasu», «Itziar», «Gotzon», «Txomin», «Itxaso»). Textos cambiados: `lessons.stage.capsAccents`, `lessons.caps22/23/24.title`, `voice.lessons.caps22/23/24-intro` y `voice.lessons.phrases30-intro`.

## Mirar primero

- **Plan 13, etapa E2 (nuevas)**: `speedTest.*` (sobre todo los plurales `wpm`, `seconds`, `limit.minutes` y las frases con «{expected}»/«{typed}») y `lessons.speed.*`. **Etapa A**: textos del deslizador de letra.
- **Plan 13, etapa D (nuevas)**: `voiceHelp.*` (los nombres de los menús de cada sistema, sin comprobar en un equipo en ese idioma), `voice.keys.{a,e,o}-grave`, `voice.keys.i-dieresis`, `settings.voiceChoice.advice`, `voiceTest.searching/noDevice`, `profile.localeHelp`; en català, `voice.keys.1` pasa de «u» a «un» (se confundía con la letra).
- **Plan 13, etapa B (nuevas)**: `profile.unlock*` y `settings.targetRing`.
- **Etapa H (nuevas)**: `games.prizes`, `games.new`, `games.best.*`, `games.plays.*`, `games.settings` y `games.allSettings`.
- **Etapa G (nuevas)**: `creature.*` (nombres de criaturas y duendes), `game.magicWords.*`, `games.magicWords*`, `profile.album*`, `profile.creatures`, `reward.creatures`, `voice.games.magicWords-*`, `voice.rewards.creatures` y el nombre «Taller de criaturas» / «Taller de criatures» / «Izakien tailerra».
- **Etapa F (nuevas)**: `catch.theme.*`, `game.catch.*`, `games.catch*`, `voice.games.catch-*` y el nombre «Chuvia máxica» / «Pluja màgica» / «Euri magikoa».
- **Etapa E (nuevas)**: `game.race.place`, `car.*`, `voice.games.race-*` y el nombre «Gran Premio» / «Sari Nagusia».
- **Etapa D (nuevas)**: `voice.hints.*`, `settings.objectScale*`, `settings.ageLevel*` y el nombre «Festival de globos» / «Puxiken jaialdia».
- **Galego**: letras en masculino («o F»); «papaventos», «adhesivo», «cancelo» (#), «til do eñe» (~), «corazón» (dedo).
- **Català**: Teclo con artículo («en Teclo»); «be alta» y «ve baixa»; «dit petit»; «Maj» y «Retorn» como nombres de teclas; «escapada».
- **Euskara**: «{number}. ariketa, guztira {total}», «{done}, guztira {total}» y «% {value}»; nombres de signos («baino txikiagoa», «goiko puntua», «azentu kamutsa», «ze hautsia»); «lehertu»; trato de «zu».
- **Los tres**: frases que se montan con dos puntos y un dato detrás («Ahora juega: …»), y el nombre de una letra seguido de «mayúscula».
