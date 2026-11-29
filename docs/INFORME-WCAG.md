# Informe WCAG 2.2 AA

Fecha: 2026-11-29. Alcance: las 10 pantallas, lección y los cuatro juegos en marcha y terminados, diálogos.
Evaluación propia (pruebas automáticas y lectura del código), **sin auditoría externa ni prueba con personas**.

**Conclusión:** no quedan incumplimientos conocidos. No se puede declarar la conformidad hasta ejecutar
`docs/GUION-LECTOR.md` y las comprobaciones manuales del final.

Método: axe en 4 variantes (claro, oscuro, alto contraste, letra al 200 %) y `tests/a11y/wcag.spec.ts`
en Edge. «Prueba» = automático; «Código» = lectura; «Manual» = falta una persona.

| Criterio | Resultado | Cómo |
| --- | --- | --- |
| 1.1.1, 1.3.1, 1.3.2, 4.1.2 Nombres y estructura | Cumple | Prueba (axe), Código; orden leído: Manual |
| 1.2.x Multimedia | No aplica | Sin vídeo; toda voz tiene texto |
| 1.3.3, 1.4.1 Sin depender de forma o color | Cumple | Código: dedo = color + trazo + texto |
| 1.3.4 Orientación, 1.4.4 Ampliar | Cumple | Prueba: sin bloqueo; letra al 200 % sin desbordes |
| 1.3.5 Finalidad de los campos | No aplica | El apodo no es un dato personal de la lista |
| 1.4.2 Control del audio | Cumple | Código: voz y efectos se apagan en Ajustes; Escape calla la voz |
| 1.4.3 Contraste del texto | Cumple | Prueba (axe; 7:1 en alto contraste); texto del canvas: Manual |
| 1.4.5 Imágenes de texto | Cumple | Código: el canvas es decorativo y se repite en texto |
| 1.4.10 Reflujo, 1.4.12 Espaciado | Cumple | Prueba a 320 px |
| 1.4.11 Contraste no textual | Cumple | Cálculo sobre `tokens.css`: mínimo 3,73:1 (claro), 4,35:1 (oscuro), 8,24:1 (alto) |
| 1.4.13 Contenido al pasar o enfocar | No aplica | No hay |
| 2.1.1, 2.1.2 Teclado sin trampas | Cumple | Prueba: Tab recorre y sale de todo |
| 2.1.4 Atajos de un carácter | Cumple | Código: solo dentro de la zona; F2 no es carácter |
| 2.2.1 Tiempo ajustable | Cumple | Código: «sin límite de tiempo»; sin él, nadie pierde |
| 2.2.2 Pausar | Cumple | Código: el juego se para al salir de la zona y con poco movimiento |
| 2.3.1 Destellos | Cumple | Código: sin parpadeos ni animaciones en bucle |
| 2.4.1, 2.4.2, 2.4.5, 2.4.6 Navegación y títulos | Cumple | Prueba: salto, título propio, un h1. 2.4.5: menú y listas |
| 2.4.3 Orden del foco | Cumple | Prueba: foco al título y vuelta tras los diálogos |
| 2.4.4 Propósito de los enlaces | Cumple | Código: «Empezar» se describe con su lección |
| 2.4.7, 2.4.11 Foco visible y no tapado | Cumple | Prueba, letra ×1 y ×2 (incidencia 1) |
| 2.5.1, 2.5.2, 2.5.4, 2.5.7 Puntero | Cumple | Código: solo clics; sin gestos, arrastre ni sensores |
| 2.5.3 Etiqueta en el nombre | Cumple | Código: los botones se nombran con su texto |
| 2.5.8 Tamaño del objetivo | Cumple | Prueba: ≥ 44 px (se pide 24) |
| 3.1.1, 3.1.2 Idioma | Cumple | Prueba (axe); todo en español |
| 3.2.x Previsible y coherente | Cumple | Código: mismo menú; ningún cambio al enfocar |
| 3.3.1, 3.3.3 Errores | Cumple | Prueba (incidencia 2) |
| 3.3.2 Etiquetas | Cumple | Prueba (axe) |
| 3.3.4 Prevención | Cumple | Código: borrar pide escribir BORRAR |
| 3.3.7, 3.3.8 Datos repetidos, acceso | No aplica | Sin cuentas ni procesos en varios pasos |
| 4.1.3 Mensajes de estado | Cumple | Código: `role=status` y `aria-live`; lectura real: Manual |

## Incidencias resueltas en la Etapa 10
1. **2.4.11**: con la letra al 200 %, el subtítulo de la voz tapaba por completo el elemento con foco
   (margen fijo de 5rem). Ahora el margen sigue la altura del subtítulo (`VoiceCaption`).
2. **3.3.1**: en el borrado, el error no estaba enlazado al campo. Ahora `aria-invalid` y descripción (`TextField`).
3. Pruebas inestables de `settings.spec.ts` y `voice.spec.ts`: ahora esperan al foco y a cada voz.

## Rendimiento y sin conexión
- Peso sin audios: 1,64 MB (límite 5 MB; `scripts/size.mjs`).
- `npm run test:perf` (PC de desarrollo con CPU ×6 más lenta, 1366 × 768): inicio 439 ms; juegos, carga 829 a 1018 ms,
  imagen 6,9 ms, respuesta a la tecla 18 a 29 ms. **No sustituye a un Chromebook**: la GPU y la memoria no se limitan
  y el inicio se sirve en local.
- Sin conexión (`offline.spec.ts`): todas las pantallas, 4 lecciones, 4 juegos y OpenDyslexic; 0 peticiones externas.

## Pendiente de una persona
- `docs/GUION-LECTOR.md` con NVDA, VoiceOver y ChromeVox.
- Chromebook real: fluidez, voz en español y teclas muertas.
- Safari/iOS y Firefox (todas las pruebas usan Edge); contraste del texto dibujado en el canvas.
- Escuchar voz y efectos a la vez; probar con niños de 6 a 12 años.
