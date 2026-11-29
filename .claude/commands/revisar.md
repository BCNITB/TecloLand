---
description: Revisión de código acotada al diff, sin releer todo el proyecto
argument-hint: [archivo o rama opcional]
---
Revisa SOLO los cambios pendientes: ejecuta `git diff --stat` y después `git diff -- $ARGUMENTS` (si está vacío, todo el diff).

Reglas:
- Lee archivos completos solo si el diff no basta para entender el problema.
- Busca únicamente: bugs, regresiones, fallos de accesibilidad (foco, ARIA, contraste, teclado), manejo del teclado español (Ñ, acentos, teclas muertas), fugas de memoria en Phaser (listeners/timers sin destruir), y violaciones de `CLAUDE.md`.
- Ignora estilo (lo cubre el linter).
- No reescribas código: da una lista de hallazgos con `archivo:línea`, gravedad (alta/media/baja) y arreglo propuesto en 1 línea.
- Máximo 15 hallazgos, ordenados por gravedad. Si no hay problemas, di "Sin hallazgos" y nada más.
