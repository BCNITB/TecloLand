import { combine, isAccent } from './deadKeys';
import { keyByCode } from './layout';
import type { KeyPress, Layout, Unsubscribe } from './types';

const MODIFIERS = new Set(['Shift', 'CapsLock', 'AltGraph']);
// prettier-ignore
const NAMED = new Set([
  'Enter', 'Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
]);
const CONTROLS = 'a, button, input, select, textarea, summary';

export interface KeyInput {
  subscribe(fn: (press: KeyPress) => void): Unsubscribe;
  destroy(): void;
}

/** Alt Gr llega en Windows como Ctrl+Alt: no es un atajo. */
function isShortcut(event: KeyboardEvent): boolean {
  if (event.metaKey) return true;
  return (event.ctrlKey || event.altKey) && !event.getModifierState('AltGraph');
}

function onControl(event: KeyboardEvent): boolean {
  return event.target instanceof Element && event.target.closest(CONTROLS) !== null;
}

/** Carácter de `event.key`; `undefined` si es una tecla con nombre. */
function charOf(key: string): string | undefined {
  const points = [...key.normalize('NFC')];
  if (points.length === 1) return points[0];
  // Dos caracteres («´n»): el acento no casaba con la letra; cuenta la letra.
  return points.length === 2 && isAccent(points[0] ?? '') ? points[1] : undefined;
}

/** Normaliza el teclado dentro de `target`: un evento por carácter final, sin repeticiones ni atajos. */
export function createKeyInput(target: HTMLElement, layout: Layout): KeyInput {
  const listeners = new Set<(press: KeyPress) => void>();
  let pending: string | null = null;

  function emit(type: KeyPress['type'], key: string, event: KeyboardEvent) {
    const press = { type, key, code: event.code, capsLock: event.getModifierState('CapsLock') };
    for (const fn of listeners) fn(press);
  }

  function deadAccent(event: KeyboardEvent): string | null {
    const level = event.getModifierState('AltGraph') ? 'altGr' : event.shiftKey ? 'shift' : 'base';
    const accent = keyByCode(layout, event.code)?.[level];
    return accent !== undefined && isAccent(accent) ? accent : null;
  }

  function onDead(event: KeyboardEvent) {
    // Sin preventDefault: el sistema debe poder componer la letra.
    if (event.repeat) return;
    pending = deadAccent(event);
    if (pending !== null) emit('dead', pending, event);
  }

  function onKeydown(event: KeyboardEvent) {
    const { key } = event;
    if (isShortcut(event) || onControl(event)) return;
    if (key === 'Dead') return onDead(event);
    if (MODIFIERS.has(key)) {
      if (!event.repeat) emit('modifier', key, event);
      return;
    }
    const named = NAMED.has(key);
    const char = named ? key : charOf(key);
    if (char === undefined) return;

    event.preventDefault(); // ni desplazamiento ni búsqueda rápida
    if (event.repeat) return;
    const accent = pending;
    pending = null;
    if (named) emit('named', key, event);
    else emit('char', (accent === null ? null : combine(accent, char)) ?? char, event);
  }

  const onBlur = () => {
    pending = null;
  };

  target.addEventListener('keydown', onKeydown);
  target.addEventListener('blur', onBlur);
  return {
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
    destroy() {
      target.removeEventListener('keydown', onKeydown);
      target.removeEventListener('blur', onBlur);
      listeners.clear();
    },
  };
}
