import { ES_LAYOUT, keySequence } from '../../input/layout';
import type { Exercise, ExerciseKind } from '../types';

export const MAX_LINES = 60;
export const MAX_LINE = 80;
export const MAX_TITLE = 40;

export interface TextLesson {
  title: string;
  exercises: readonly Exercise[];
  /** Líneas que no se pueden escribir con el teclado o que no caben. */
  skipped: number;
}

/** Signos tipográficos que el teclado no tiene. */
const PLAIN: readonly [RegExp, string][] = [
  [/[“”«»„]/g, '"'],
  [/[‘’]/g, "'"],
  [/[‐‑–—]/g, '-'],
  [/…/g, '...'],
  [/ŀ/g, 'l·'],
  [/Ŀ/g, 'L·'],
];

function clean(text: string): string {
  const plain = PLAIN.reduce((value, [from, to]) => value.replace(from, to), text.normalize('NFC'));
  return plain.replace(/\s+/g, ' ').trim();
}

function kindOf(line: string): ExerciseKind {
  if ([...line].length === 1) return 'key';
  return line.includes(' ') ? 'phrase' : 'word';
}

function writable(line: string): boolean {
  return [...line].every((char) => keySequence(ES_LAYOUT, char).length > 0);
}

function titleOf(text: string): string {
  return [...clean(text)].slice(0, MAX_TITLE).join('').trim();
}

/** UTF-8 o, si no lo es, la codificación de los editores antiguos de Windows. */
export function decodeText(bytes: Uint8Array): string {
  try {
    return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
  } catch {
    return new TextDecoder('windows-1252').decode(bytes);
  }
}

/** Una letra, palabra o frase por línea. `null` si ninguna sirve. */
export function parseTextLesson(text: string, fileName: string): TextLesson | null {
  const groups: { kind: ExerciseKind; items: string[] }[] = [];
  let title = '';
  let skipped = 0;
  let used = 0;
  let seen = false;
  let fresh = true; // la línea siguiente abre ejercicio

  for (const raw of text.split(/\r\n|\r|\n/)) {
    const line = clean(raw);
    if (line === '') {
      fresh = true;
      continue;
    }
    const first = !seen;
    seen = true;
    // «#» a solas es la tecla almohadilla.
    if (first && /^#+\s*[^\s#]/.test(line)) {
      title = titleOf(line.replace(/^#+/, ''));
      continue;
    }
    if (used >= MAX_LINES || [...line].length > MAX_LINE || !writable(line)) {
      skipped += 1;
      continue;
    }
    used += 1;
    const kind = kindOf(line);
    const last = groups.at(-1);
    if (!fresh && last?.kind === kind) last.items.push(line);
    else groups.push({ kind, items: [line] });
    fresh = false;
  }

  if (groups.length === 0) return null;
  const exercises = groups.map((group, index) => ({ id: `e${index + 1}`, ...group, repeat: 1 }));
  return { title: title || titleOf(fileName.replace(/\.txt$/i, '')), exercises, skipped };
}
