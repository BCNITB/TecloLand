# Audios de voz

Opcionales: lo que no tenga audio lo dice la voz del dispositivo. Los textos salen de `voice.*` en `src/i18n/es.json`.

## Pasos

1. Ver lo que falta (CSV: id, archivo, texto, estado): `npm run -s audio -- list`.
2. Grabar o generar cada texto y guardarlo en la ruta indicada dentro de `public/audio/es/`.
   Ejemplo: `keys.enye` → `keys/enye.mp3`.
3. Preparar cada archivo (mono, sin silencio inicial y volumen igualado):
   ```
   ffmpeg -i entrada.wav -ac 1 -ar 44100 -af "silenceremove=start_periods=1:start_threshold=-45dB,loudnorm=I=-16:TP=-1.5" -b:a 64k salida.mp3
   ```
4. `npm run audio -- manifest` (regenera `manifest.json`) y `npm run audio -- check`.
5. Escucharlos todos en Ajustes → «Escuchar todas las teclas».

## Criterios

- Español de España, voz clara y amable, sin prisa; menos de 2 s por tecla y de 100 KB por archivo.
- Las mayúsculas se forman con dos audios seguidos: la letra y `keys/uppercase`.
- Todo en el mismo formato (`mp3` o `m4a`); nombres en minúsculas, sin tildes ni Ñ.

## Origen y licencia (por decidir)

- **Grabación propia:** permiso por escrito de quien pone la voz; si es menor, de sus tutores.
- **Síntesis local (p. ej. Piper):** comprobar la licencia del modelo de voz y de sus datos, además de la del programa.
- **Voces del sistema o en la nube:** comprobar que permiten redistribuir el audio.
- Anotar el origen y la licencia en `public/audio/es/LICENSE.txt`.
