import { expect, it } from 'vitest';
import { GAME_IDS } from '../../games/loader';
import { paletteFor } from './palette';
import { previewOf } from './preview';

it.each(GAME_IDS)('%s: vista previa con piezas dentro del cuadro y que cambian con el tema', (game) => {
  const look = { car: 'classic', theme: 'sea' } as const;
  const { pieces } = previewOf(game, { ...look, highContrast: false, palette: paletteFor('light') });
  expect(pieces.some(({ move }) => move !== 'still')).toBe(true);
  for (const { src, x, y, width, move } of pieces) {
    expect(src).toContain('viewBox'); // sin él, la imagen no se adapta
    expect(Math.min(x, y)).toBeGreaterThanOrEqual(0);
    if (move !== 'road') expect(x + width).toBeLessThanOrEqual(100);
  }
  const contrast = previewOf(game, { ...look, highContrast: true, palette: paletteFor('highContrast') });
  expect(contrast.pieces).not.toEqual(pieces);
});

it('la vista previa enseña el coche y el lugar elegidos', () => {
  const look = {
    palette: paletteFor('light'),
    highContrast: false,
    car: 'classic',
    theme: 'forest',
  } as const;
  expect(previewOf('race', { ...look, car: 'rocket' })).not.toEqual(previewOf('race', look));
  expect(previewOf('catch', { ...look, theme: 'space' })).not.toEqual(previewOf('catch', look));
});
