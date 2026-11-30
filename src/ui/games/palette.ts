import type { GamePalette } from '../../games/loader';

const SPARKS = ['#ef5350', '#ffd23f', '#5aa9f0', '#5fbf6b', '#b983d9'] as const;

const LIGHT: GamePalette = {
  sky: '#bfe6ff',
  cloud: '#ffffff',
  far: '#9fc3d9',
  mid: '#8fcf8a',
  near: '#4f9e58',
  edge: '#2b2b33',
  sparks: SPARKS,
};

const DARK: GamePalette = {
  sky: '#18233d',
  cloud: '#3b4a6b',
  far: '#2c3a5c',
  mid: '#24503f',
  near: '#1b3a2e',
  edge: '#9aa7b8',
  sparks: SPARKS,
};

/** Formas en negro que se distinguen por el contorno. */
const HIGH_CONTRAST: GamePalette = {
  sky: '#000000',
  cloud: '#000000',
  far: '#000000',
  mid: '#000000',
  near: '#000000',
  edge: '#ffffff',
  sparks: ['#ffe600', '#ffffff', '#9ccbff'],
};

/** Colores del mundo según `data-theme`. */
export function paletteFor(theme: string | undefined): GamePalette {
  if (theme === 'highContrast') return HIGH_CONTRAST;
  return theme === 'dark' ? DARK : LIGHT;
}
