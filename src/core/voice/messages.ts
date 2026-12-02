import type { LayoutKey } from '../input';
import { getLocale, t } from '../../i18n';
import type { ClipId, VoiceKey, VoiceMessage } from './types';

type ClipName<K> = K extends `keys.${infer N}` ? N : never;
type KeyClip = ClipName<ClipId>;

const letters = [...'abcdefghijklmnñopqrstuvwxyz'];
const accents = [...'áéíóúüàèòï'];

/** Grupos de teclas por su `event.key`, en el orden de la pantalla de pruebas. */
export const KEY_GROUPS = {
  letters,
  accents,
  capitals: [...letters, ...accents].map((letter) => letter.toUpperCase()),
  numbers: [...'1234567890'],
  signs: [...'.,;:¿?¡!-_\'"()+*/=<>@#%&$€|\\[]{}~¬·ºªç´`¨^'],
  // prettier-ignore
  special: [
    ' ', 'Enter', 'Backspace', 'Delete', 'Tab', 'Shift', 'CapsLock', 'Escape', 'Control', 'Alt', 'AltGraph',
    'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown',
  ],
} as const satisfies Record<string, readonly string[]>;

// prettier-ignore
const NAMED: Readonly<Record<string, KeyClip>> = {
  ñ: 'enye', á: 'a-tilde', é: 'e-tilde', í: 'i-tilde', ó: 'o-tilde', ú: 'u-tilde', ü: 'u-dieresis',
  à: 'a-grave', è: 'e-grave', ò: 'o-grave', ï: 'i-dieresis',
  '.': 'period', ',': 'comma', ';': 'semicolon', ':': 'colon', '¿': 'question-open', '?': 'question',
  '¡': 'exclamation-open', '!': 'exclamation', '-': 'hyphen', _: 'underscore', "'": 'apostrophe',
  '"': 'quote', '(': 'paren-open', ')': 'paren-close', '+': 'plus', '*': 'asterisk', '/': 'slash',
  '=': 'equals', '<': 'less', '>': 'greater', '@': 'at', '#': 'hash', '%': 'percent', '&': 'ampersand',
  $: 'dollar', '€': 'euro', '|': 'bar', '\\': 'backslash', '[': 'bracket-open', ']': 'bracket-close',
  '{': 'brace-open', '}': 'brace-close', '~': 'virgulilla', '¬': 'negation', '·': 'middle-dot',
  º: 'ordinal-o', ª: 'ordinal-a', ç: 'cedilla', '´': 'acute', '`': 'grave', '¨': 'dieresis',
  '^': 'circumflex', ' ': 'space', Enter: 'enter', Backspace: 'backspace', Delete: 'delete', Tab: 'tab',
  Shift: 'shift', CapsLock: 'caps-lock', Escape: 'escape', Control: 'control', Alt: 'alt',
  AltGraph: 'alt-gr', ArrowLeft: 'arrow-left', ArrowRight: 'arrow-right', ArrowUp: 'arrow-up',
  ArrowDown: 'arrow-down',
};

const KEY_CLIPS = new Map<string, KeyClip>(Object.entries(NAMED));
// Letras sin tilde y cifras: el audio se llama como la tecla.
for (const key of 'abcdefghijklmnopqrstuvwxyz0123456789') KEY_CLIPS.set(key, key as KeyClip);

export function clipMessage(...clips: ClipId[]): VoiceMessage {
  return {
    text: clips.map((id) => t(`voice.${id}`)).join(' '),
    lang: getLocale(), // «repetir» puede llegar tras cambiar de idioma
    clips,
  };
}

/** Mensaje de una clave `voice.*`; «repetir» vuelve a decir la tecla, no esto. */
export function spokenMessage(key: VoiceKey): VoiceMessage {
  return { ...clipMessage(key.slice('voice.'.length) as ClipId), repeatable: false };
}

/** Mensaje para un `event.key`; `null` si no es una tecla que se pueda nombrar. */
export function keyMessage(key: string): VoiceMessage | null {
  const normal = key.normalize('NFC');
  const clip = KEY_CLIPS.get(normal);
  if (clip) return clipMessage(`keys.${clip}`);
  if ([...normal].length !== 1) return null; // «Dead», «F5»…
  const lower = KEY_CLIPS.get(normal.toLowerCase());
  return lower ? clipMessage(`keys.${lower}`, 'keys.uppercase') : { text: normal };
}

/** Pista breve: con qué dedo se pulsa. */
export function fingerHintMessage({ hand, finger }: Pick<LayoutKey, 'hand' | 'finger'>): VoiceMessage {
  return spokenMessage(`voice.hints.${hand}-${finger}`);
}

const FEEDBACK = {
  hit: ['feedback.hit-1', 'feedback.hit-2', 'feedback.hit-3'],
  miss: ['feedback.miss-1', 'feedback.miss-2'],
} as const;

/** Rota entre las frases según `turn`; «repetir» nunca vuelve a decirlas. */
export function feedbackMessage(kind: keyof typeof FEEDBACK, turn = 0): VoiceMessage {
  const options = FEEDBACK[kind];
  return { ...clipMessage(options[turn % options.length] ?? options[0]), repeatable: false };
}
