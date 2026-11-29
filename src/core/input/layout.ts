import raw from '../../data/layouts/es-ES.json' with { type: 'json' };
import { decompose } from './deadKeys';
import type { KeyStep, Layout, LayoutKey, Level } from './types';

export const ES_LAYOUT: Layout = raw as LayoutKey[];

const LEVELS: readonly Level[] = ['base', 'shift', 'altGr'];

export function keyByCode(layout: Layout, code: string): LayoutKey | undefined {
  return layout.find((key) => key.code === code);
}

function findStep(layout: Layout, char: string, dead: boolean): KeyStep | null {
  for (const level of LEVELS) {
    const key = layout.find((item) => item[level] === char && (item.dead?.includes(level) ?? false) === dead);
    if (!key) continue;
    if (level === 'base') return { key };
    // Mayús se pulsa con la mano contraria a la de la tecla.
    const shift = key.hand === 'left' ? 'ShiftRight' : 'ShiftLeft';
    const modifier = keyByCode(layout, level === 'shift' ? shift : 'AltRight');
    return modifier ? { key, modifier } : { key };
  }
  return null;
}

/** Pulsaciones para un carácter o tecla con nombre (`event.key`); vacío si la distribución no lo tiene. */
export function keySequence(layout: Layout, target: string): KeyStep[] {
  const char = target.normalize('NFC');
  const direct = findStep(layout, char, false);
  if (direct) return [direct];
  const parts = decompose(char);
  if (!parts) return [];
  const accent = findStep(layout, parts.accent, true);
  const letter = findStep(layout, parts.letter, false);
  return accent && letter ? [accent, letter] : [];
}

/** Carácter (o acento) que da una pulsación. */
export function stepChar({ key, modifier }: KeyStep): string | undefined {
  if (!modifier) return key.base;
  return modifier.base === 'Shift' ? key.shift : key.altGr;
}

const LETTER = /^[a-zñ]$/;

/** Falso si una letra sale en una tecla que no es la suya: el teclado tiene otra distribución. */
export function matchesLayout(layout: Layout, code: string, char: string): boolean {
  const key = keyByCode(layout, code);
  if (!key || key.altGr === char) return true;
  const typed = char.toLowerCase();
  // Sin tilde, salvo las que son letra propia.
  const plain = /[ñç]/.test(typed) ? typed : typed.normalize('NFD').charAt(0);
  if (!LETTER.test(plain) && !LETTER.test(key.base)) return true;
  return plain === key.base;
}
