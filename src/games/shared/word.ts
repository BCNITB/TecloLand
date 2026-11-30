import type { SessionTarget } from '../../core/lessons';

/** La palabra en la que está la letra (en las frases, solo esa). El espacio va con la de antes. */
export function wordAt({ kind, item, position, key }: SessionTarget) {
  if (kind === 'key') return null;
  const chars = [...item];
  const start = chars.slice(0, position).lastIndexOf(' ') + 1;
  const space = chars.indexOf(' ', position);
  const end = space < 0 ? chars.length : space;
  return {
    before: chars.slice(start, position).join(''),
    key: key === ' ' ? '␣' : key,
    after: chars.slice(position + 1, end).join(''),
  };
}
