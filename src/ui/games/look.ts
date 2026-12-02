import { ES_LAYOUT, keySequence } from '../../core/input';
import { carFor } from '../../core/rewards/cars';
import { settings } from '../../core/settings';
import { profiles } from '../../core/storage';
import { keyMessage } from '../../core/voice';
import type { GameLook } from '../../games/loader';
import { guideId } from '../profile/labels';
import { mascotSvg } from './mascotSvg';
import { paletteFor } from './palette';

/** Lee los colores del tema en marcha. La pieza lleva el color del dedo que la pulsa. */
export function readLook(root: HTMLElement): GameLook {
  const style = getComputedStyle(root);
  const token = (name: string) => style.getPropertyValue(name).trim();
  const { theme } = root.dataset;
  const palette = paletteFor(theme);
  return {
    font: token('--font-family'),
    line: token('--color-text'),
    ink: token('--color-on-primary'),
    paper: token('--color-surface'),
    palette,
    highContrast: theme === 'highContrast',
    objectScale: settings.get().objectScale,
    targetRing: settings.get().targetRing,
    car: carFor(settings.get().car, profiles.get().active?.rewards.stars ?? 0),
    catchTheme: settings.get().catchTheme,
    reducedMotion: root.dataset.motion === 'reduced',
    piece(key) {
      const finger = keySequence(ES_LAYOUT, key).at(-1)?.key.finger ?? 'index';
      const label = key.trim().length === 1 ? key : (keyMessage(key)?.text ?? key);
      return { label, color: token(`--finger-${finger}`) };
    },
    mascot: (mood) => mascotSvg(guideId(), mood, palette.edge),
  };
}

/** Avisa cuando cambia algo del aspecto. Devuelve cómo dejar de mirar. */
export function watchLook(onchange: () => void): () => void {
  const observer = new MutationObserver(onchange);
  observer.observe(document.documentElement, {
    attributeFilter: ['data-theme', 'data-motion', 'data-font'],
  });
  return () => observer.disconnect();
}
