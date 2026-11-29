import type { KeyStep, LayoutKey } from '../../core/input';
import { keyMessage } from '../../core/voice';
import { t, type MessageKey } from '../../i18n';

const CAPTIONS: Readonly<Record<string, MessageKey>> = {
  Backspace: 'keyboard.key.Backspace',
  Tab: 'keyboard.key.Tab',
  Enter: 'keyboard.key.Enter',
  CapsLock: 'keyboard.key.CapsLock',
  Shift: 'keyboard.key.Shift',
  Control: 'keyboard.key.Control',
  Alt: 'keyboard.key.Alt',
  AltGraph: 'keyboard.key.AltGraph',
  ' ': 'keyboard.key.space',
};

/** Rótulo de una tecla especial; `null` si se rotula con sus caracteres. */
export function keyCaption(key: LayoutKey): string | null {
  const id = CAPTIONS[key.base];
  return id ? t(id) : null;
}

export function isLetterKey(key: LayoutKey): boolean {
  return key.shift !== undefined && key.shift === key.base.toUpperCase();
}

/** Teclas de una pulsación, primero la que se mantiene. */
export function stepKeys({ key, modifier }: KeyStep): LayoutKey[] {
  return modifier ? [modifier, key] : [key];
}

export function keyName(key: LayoutKey): string {
  return keyMessage(key.base)?.text ?? key.base;
}

export function fingerName({ hand, finger }: LayoutKey): string {
  return t(`keyboard.finger.${hand}.${finger}`);
}
