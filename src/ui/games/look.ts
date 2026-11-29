import { ES_LAYOUT, keySequence } from '../../core/input';
import { keyMessage } from '../../core/voice';
import type { GameLook } from '../../games/loader';

/** Lee los colores del tema en marcha. La pieza lleva el color del dedo que la pulsa. */
export function readLook(root: HTMLElement): GameLook {
  const style = getComputedStyle(root);
  const token = (name: string) => style.getPropertyValue(name).trim();
  return {
    font: token('--font-family'),
    line: token('--color-text'),
    ink: token('--color-on-primary'),
    reducedMotion: root.dataset.motion === 'reduced',
    piece(key) {
      const finger = keySequence(ES_LAYOUT, key).at(-1)?.key.finger ?? 'index';
      const label = key.trim().length === 1 ? key : (keyMessage(key)?.text ?? key);
      return { label, color: token(`--finger-${finger}`) };
    },
  };
}
