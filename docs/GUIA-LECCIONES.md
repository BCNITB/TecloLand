# Añadir lecciones

## Sin programar: archivo .txt

En **Lecciones** se elige un archivo `.txt`. Queda en «Mis lecciones» de ese navegador, siempre abierta
y para todos los perfiles.

```
# Animales
a
s

gato
perro

El gato duerme.
```

- Cada línea es una letra, una palabra o una frase. La primera, si empieza por `#`, es el título.
- Una línea en blanco (o cambiar de letras a palabras o frases) empieza otro ejercicio.
- Límites: 60 líneas de 80 letras, 100 KB y 50 lecciones. Se guarda como UTF-8 (o Windows-1252), no UTF-16.
- Las líneas que no se pueden escribir con el teclado español se saltan y la app avisa de cuántas son.
- No pongas datos personales del alumnado en el archivo.

## En la ruta: JSON

1. Crear `src/data/lessons/es/<etapa>-<orden>-<tema>.json`. La app lo carga sola. En `gl/`, `ca/` y `eu/`, el mismo nombre, id, orden y ruta; si falta, sale la de castellano.

```json
{
  "schemaVersion": 1,
  "id": "phrases-31-animals",
  "order": 31,
  "stage": "phrases",
  "titleKey": "lessons.phrases31.title",
  "introKey": "voice.lessons.phrases31-intro",
  "newKeys": [],
  "exercises": [
    { "id": "e1", "kind": "word", "items": ["gato", "perro"], "repeat": 2 },
    { "id": "e2", "kind": "phrase", "items": ["El gato duerme."], "repeat": 1 }
  ],
  "unlock": { "requires": ["phrases-30-long"] },
  "games": ["balloons", "race", "catch", "magicWords"]
}
```

2. Añadir `titleKey` e `introKey` a `src/i18n/es.json`. La introducción se dice en voz alta:
   frases cortas, qué dedo se usa y qué se va a hacer.
3. Pruebas: número de lecciones (30) en `src/core/lessons/lessons.test.ts` y el archivo nuevo en
   `tests/helpers/lessons.ts`, que las importa una a una.
4. Comprobar, y ver qué audio falta:

```
npm run test -- src/core/lessons/lessons.test.ts
npm run test:e2e -- content
npm run -s audio -- list
```

| Campo | Regla |
| --- | --- |
| `id`, `order` | Únicos. No cambiar un `id` publicado: se pierde el progreso guardado con él |
| `stage` | `home`, `top`, `bottom`, `numbers`, `capsAccents`, `words` o `phrases` |
| `newKeys` | Teclas que se enseñan (`event.key`: `"ñ"`, `" "`, `"Shift"`) |
| `kind` | `key` (cada elemento es una tecla), `word` o `phrase` |
| `items`, `repeat` | Solo teclas ya enseñadas (aquí o antes); `repeat` es un entero desde 1 |
| `unlock.requires` | `id` de lecciones anteriores; vacío = siempre abierta |
| `games` | Juegos que la admiten; `magicWords`, solo con palabras o frases |

Las pruebas rechazan teclas no enseñadas, que no se puedan escribir o que no tengan nombre hablado.
Para insertar una lección en medio hay que renumerar `order` y los títulos, y ajustar el `unlock` de la siguiente.
