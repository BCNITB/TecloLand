# Guion con lector de pantalla

Estado: **pendiente de ejecutar por una persona**. Repetir con cada combinación y anotar el resultado abajo.

| Combinación | Versión | Fecha | Quién | Resultado |
| --- | --- | --- | --- | --- |
| NVDA + Edge o Chrome (Windows) | | | | |
| VoiceOver + Safari (macOS) | | | | |
| ChromeVox (Chromebook) | | | | |

Preparación: teclado español, navegador sin datos previos, `npm run build` y `npm run preview`.

| N.º | Qué hacer | Qué se debe oír |
| --- | --- | --- |
| 1 | Abrir la app y pulsar Tab | Enlace para saltar al contenido; luego «Menú principal» y sus cinco enlaces, con el actual marcado |
| 2 | Abrir Ajustes | El título de la pantalla nueva, sin tener que buscarlo |
| 3 | Activar «Uso un lector de pantalla» | El cambio a activado; desde aquí la voz de la app calla |
| 4 | Cambiar tema y velocidad con las flechas | Nombre del grupo, opción y porcentaje |
| 5 | Pedir volver a los ajustes del principio | Título y texto del diálogo; Escape vuelve al botón |
| 6 | Ir a Lecciones | Encabezados por etapa, plegadas o desplegadas; cada «Empezar» dice de qué lección es |
| 7 | Empezar la lección 1 | Nombre de la zona, su ayuda, la presentación y la primera tecla con su dedo |
| 8 | Escribir bien tres teclas | La tecla siguiente, sin repetirla dos veces |
| 9 | Fallar una tecla | Ánimo y otra vez la tecla; nunca un reproche |
| 10 | Pulsar Espacio y F2 | La tecla pedida, otra vez |
| 11 | Pulsar Escape; luego Tab desde la zona | Foco en «Seguir»; desde la zona, Tab también sale |
| 12 | Activar el bloqueo de mayúsculas y escribir | El aviso, una vez |
| 13 | Terminar la lección | «¡Lección terminada!» y las estrellas, en un solo mensaje |
| 14 | Jugar a los cuatro juegos | La tecla, el recuento cada cinco aciertos y el final; el dibujo no se lee |
| 15 | Lección 22 (tildes) | Primero el acento y después la letra |
| 16 | Editar el perfil | Etiqueta del apodo, dibujos por su nombre, confirmación al guardar |
| 17 | «Para personas adultas»: borrar, con otra palabra | El error al volver al campo; al escribir BORRAR, confirmación |
| 18 | Añadir una lección .txt y otro tipo de archivo | Qué se añadió y por qué falló el otro |

Para cada fallo: paso, combinación, qué se oyó y qué se esperaba. Se apunta en `docs/INFORME-WCAG.md`.
