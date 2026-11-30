import { expect, it } from 'vitest';
import { AVATARS } from '../../core/storage';
import { MASCOT_MOODS } from '../../games/shared/mascot';
import { mascotSvg } from './mascotSvg';

it('cada personaje tiene un dibujo válido y distinto por estado, sin texto', () => {
  for (const id of AVATARS) {
    const drawings = MASCOT_MOODS.map((mood) => mascotSvg(id, mood, '#2b2b33'));
    expect(new Set(drawings).size).toBe(MASCOT_MOODS.length);
    for (const svg of drawings) {
      const root = new DOMParser().parseFromString(svg, 'image/svg+xml');
      expect(root.querySelector('parsererror, text')).toBeNull();
      expect(svg).not.toMatch(/undefined|NaN/);
    }
  }
});
