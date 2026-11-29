import { describe, expect, it } from 'vitest';
import { balloonY, labelSize, REST_Y, rise, RISE_MS, SLOTS } from './model';

describe('globos', () => {
  it('con poco movimiento todos están quietos', () => {
    for (const clock of [0, 400, 9000]) expect(balloonY(0, clock, RISE_MS / 2, true)).toBe(REST_Y);
  });

  it('solo sube el globo que toca y sale entero', () => {
    expect(balloonY(0, 0, RISE_MS, false)).toBeLessThan(-150);
    expect(balloonY(1, 0, RISE_MS, false)).toBe(balloonY(1, 0, 0, false));
  });

  it('un globo que se va vuelve a empezar', () => {
    expect(rise(0, 16)).toEqual({ risen: 16, escaped: false });
    expect(rise(RISE_MS - 10, 16)).toEqual({ risen: 0, escaped: true });
  });

  it('los huecos no se solapan', () => {
    SLOTS.slice(1).forEach((slot, index) => {
      const before = SLOTS[index] ?? slot;
      expect(slot.x - before.x).toBeGreaterThan(85 * (slot.scale + before.scale));
    });
  });

  it('el rótulo largo se encoge', () => {
    expect(labelSize('f')).toBe(96);
    expect(labelSize('espacio')).toBeLessThan(40);
  });
});
