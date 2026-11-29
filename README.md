# TecloLand

App web para que niños y niñas de 6 a 12 años aprendan mecanografía jugando, en español y con el teclado de España.
Cada tecla se dice en voz alta y se resalta en pantalla. Funciona sin conexión, sin cuentas y sin enviar datos.

- **Familias y docentes:** [manual](docs/MANUAL.md) · [privacidad](docs/PRIVACIDAD.md)
- **Para ampliarla:** [añadir lecciones](docs/GUIA-LECCIONES.md) · [añadir juegos](docs/GUIA-JUEGOS.md) · [sustituir voces](docs/AUDIOS.md)
- **Técnica:** [arquitectura](docs/ARQUITECTURA.md) · [accesibilidad](docs/INFORME-WCAG.md) · [estado](docs/ESTADO.md)

## Instalación y ejecución

Hace falta Node.js 22.12 o posterior.

```
npm ci
npm run dev
```

La app se abre en la dirección que muestra la terminal (normalmente `http://localhost:5173`).
El uso sin conexión solo existe en la versión compilada: `npm run build` y `npm run preview`.

## Comprobaciones

| Comando | Qué hace |
| --- | --- |
| `npm run typecheck` · `npm run lint` | Tipos y estilo |
| `npm run test` (o `npm run test -- <archivo>`) | Pruebas unitarias |
| `npm run test:e2e` · `npm run test:a11y` | Recorridos y accesibilidad; usan el Edge del sistema |
| `npm run test:perf` | Peso (< 5 MB sin audios) y rendimiento |
| `npm run audio -- check` | Coherencia de los audios de voz |

## Despliegue estático

1. `npm run build` genera `dist/`.
2. Copiar **el contenido** de `dist/` a cualquier alojamiento de archivos. No hay servidor propio ni base de datos.

- Vale cualquier carpeta (`https://centro.example/tecloland/`): las rutas son relativas y las pantallas van tras `#`,
  así que no hacen falta redirecciones.
- **HTTPS** es necesario para instalarla y usarla sin conexión (salvo en `localhost`). Con HTTP, solo en línea.
- No se abre con doble clic en `index.html` (`file://`): hay que servirla.
- Conviene servir `index.html` y `sw.js` con `Cache-Control: no-cache`; lo de `assets/` puede guardarse mucho tiempo.
- Al publicar una versión nueva se sustituyen todos los archivos. Cada dispositivo la descarga
  en segundo plano y la estrena cuando se cierran todas las ventanas de la app.
- El navegador guarda los perfiles por origen: cambiar de dominio o de protocolo los deja atrás,
  y dos carpetas del mismo dominio los comparten.
- El alojamiento puede registrar direcciones IP: ver [privacidad](docs/PRIVACIDAD.md).

## Licencias

Phaser y Svelte: MIT. Fuentes Lexend y OpenDyslexic: OFL (`public/fonts/LICENSE-*.txt`).
La licencia de TecloLand y la de las futuras voces están por decidir.
