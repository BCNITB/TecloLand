# Revisión de traducciones

`gl.json`, `ca.json` y `eu.json` son traducciones generadas por IA a partir de `es.json` (2026-11-29 y 30). **Ninguna está revisada por un hablante nativo.**

| Idioma | Archivo | Estado | Revisado por / fecha |
| --- | --- | --- | --- |
| Galego | `src/i18n/gl.json` | Pendiente de revisión por hablante nativo | – |
| Català | `src/i18n/ca.json` | Pendiente de revisión por hablante nativo | – |
| Euskara | `src/i18n/eu.json` | Pendiente de revisión por hablante nativo | – |

Al revisar: corregir el JSON, ejecutar `npm run i18n` y anotar aquí nombre y fecha. Las claves nuevas vuelven a poner el idioma como pendiente.

## Mirar primero

- **Etapa H (nuevas)**: `games.prizes`, `games.new`, `games.best.*`, `games.plays.*`, `games.settings` y `games.allSettings`.
- **Etapa G (nuevas)**: `creature.*` (nombres de criaturas y duendes), `game.magicWords.*`, `games.magicWords*`, `profile.album*`, `profile.creatures`, `reward.creatures`, `voice.games.magicWords-*`, `voice.rewards.creatures` y el nombre «Taller de criaturas» / «Taller de criatures» / «Izakien tailerra».
- **Etapa F (nuevas)**: `catch.theme.*`, `game.catch.*`, `games.catch*`, `voice.games.catch-*` y el nombre «Chuvia máxica» / «Pluja màgica» / «Euri magikoa».
- **Etapa E (nuevas)**: `game.race.place`, `car.*`, `voice.games.race-*` y el nombre «Gran Premio» / «Sari Nagusia».
- **Etapa D (nuevas)**: `voice.hints.*`, `settings.objectScale*`, `settings.ageLevel*` y el nombre «Festival de globos» / «Puxiken jaialdia».
- **Galego**: letras en masculino («o F»); «papaventos», «adhesivo», «cancelo» (#), «til do eñe» (~), «corazón» (dedo).
- **Català**: Teclo con artículo («en Teclo»); «be alta» y «ve baixa»; «dit petit»; «Maj» y «Retorn» como nombres de teclas; «escapada».
- **Euskara**: «{number}. ariketa, guztira {total}», «{done}, guztira {total}» y «% {value}»; nombres de signos («baino txikiagoa», «goiko puntua», «azentu kamutsa», «ze hautsia»); «lehertu»; trato de «zu».
- **Los tres**: frases que se montan con dos puntos y un dato detrás («Ahora juega: …»), y el nombre de una letra seguido de «mayúscula».
- Las lecciones siguen en castellano: los títulos 22 y 23 hablan de las tildes castellanas a propósito.
