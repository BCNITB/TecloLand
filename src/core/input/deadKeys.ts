const MARKS: ReadonlyMap<string, string> = new Map([
  ['´', '́'],
  ['`', '̀'],
  ['¨', '̈'],
  ['^', '̂'],
  ['~', '̃'],
]);

export function isAccent(char: string): boolean {
  return MARKS.has(char);
}

/** Letra con el acento; con espacio, el acento suelto. `null` si en español no se combinan. */
export function combine(accent: string, char: string): string | null {
  const mark = MARKS.get(accent);
  if (mark === undefined) return null;
  if (char === ' ') return accent;
  const letters = accent === '~' ? /^[ano]$/i : /^[aeiou]$/i;
  return letters.test(char) ? (char + mark).normalize('NFC') : null;
}

/** «á» → acento «´» y letra «a»; `null` si no lleva acento de tecla muerta. */
export function decompose(char: string): { accent: string; letter: string } | null {
  if (isAccent(char)) return { accent: char, letter: ' ' };
  const [letter, mark, ...rest] = [...char.normalize('NFD')];
  if (!letter || !mark || rest.length > 0) return null;
  for (const [accent, value] of MARKS) if (value === mark) return { accent, letter };
  return null;
}
