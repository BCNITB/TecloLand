import { describe, expect, it } from 'vitest';
import { createSession, type Lesson } from '../../core/lessons';
import { WAIT_MS, WORLD } from '../shared/layout';
import { wordAt } from '../shared/word';
import { BALLOON, balloonAt, balloonsFor, GOLD_SHAPE, layoutFor, shapeOf, SHAPES } from './model';

function upcoming(...exercises: Pick<Lesson['exercises'][number], 'kind' | 'items'>[]) {
  const lesson: Lesson = {
    schemaVersion: 1,
    id: 'x',
    order: 1,
    stage: 'custom',
    titleKey: 'lessons.home05.title',
    introKey: 'voice.lessons.home05-intro',
    newKeys: [],
    exercises: exercises.map((exercise, index) => ({ ...exercise, id: `e${index}`, repeat: 1 })),
    unlock: { requires: [] },
    games: [],
  };
  return createSession(lesson).upcoming(100);
}

const keys = (list: ReturnType<typeof upcoming>) =>
  balloonsFor(list)
    .map(({ key }) => key)
    .join('');

describe('huecos', () => {
  for (const age of ['6-8', '9-12'] as const) {
    for (const size of [1, 1.25, 1.5]) {
      it(`los globos caben y no se solapan: ${age}, ${size}`, () => {
        const { slots } = layoutFor(age, size);
        const half = (scale: number) => (BALLOON.width / 2) * scale;
        slots.forEach(({ x, y, scale }, index) => {
          const before = slots[index - 1];
          if (before) expect(x - before.x).toBeGreaterThan(half(scale) + half(before.scale));
          expect(x - half(scale)).toBeGreaterThan(0);
          expect(x + half(scale)).toBeLessThan(640); // ahí empieza la mascota
          expect(y - (BALLOON.height / 2) * scale).toBeGreaterThan(0);
          expect(y + (BALLOON.height / 2) * scale).toBeLessThan(WORLD.height);
        });
      });
    }
  }

  it('la letra crece tanto como se pide', () => {
    const shown = (size: number) => {
      const { slots, letter } = layoutFor('6-8', size);
      return (slots[0]?.scale ?? 0) * letter;
    };
    expect(shown(1.5) / shown(1)).toBeCloseTo(1.5);
  });

  it('de 9 a 12 años se ven más globos', () => {
    expect(layoutFor('9-12', 1).slots.length).toBeGreaterThan(layoutFor('6-8', 1).slots.length);
  });
});

describe('movimiento', () => {
  const slot = { x: 100, y: 150, scale: 1 };

  it('entra desde abajo y se queda en su sitio', () => {
    expect(balloonAt(slot, 0, 0, 0, 0).y).toBeGreaterThan(WORLD.height);
    expect(balloonAt(slot, 0, 5000, 0, 0)).toEqual({ x: 100, y: 150 });
  });

  it('la letra no deja de verse hasta que el globo se va por un lado', () => {
    const before = balloonAt(slot, 0, 5000, WAIT_MS * 0.8, 0);
    expect(before.x).toBe(slot.x);
    expect(before.y).toBeGreaterThan(50);
    expect(balloonAt(slot, 0, 5000, WAIT_MS, 0).x).toBeLessThan(-BALLOON.width / 2);
  });
});

describe('letras y palabras', () => {
  it('en las palabras, un globo por cada letra que queda', () => {
    const list = upcoming({ kind: 'word', items: ['sal', 'ala'] });
    expect(keys(list)).toBe('sal');
    expect(keys(list.slice(2))).toBe('l');
    expect(keys(list.slice(3))).toBe('ala');
  });

  it('las letras sueltas van seguidas hasta la primera palabra', () => {
    expect(keys(upcoming({ kind: 'key', items: ['f', 'j'] }, { kind: 'word', items: ['sal'] }))).toBe('fj');
    const last = upcoming({ kind: 'word', items: ['sa'] }, { kind: 'key', items: ['f'] });
    expect(keys(last.slice(1))).toBe('a');
  });

  it('de las frases se enseña la palabra de ahora', () => {
    const at = (index: number) => {
      const target = upcoming({ kind: 'phrase', items: ['el sol sale'] })[index];
      return target ? wordAt(target) : null;
    };
    expect(at(4)).toEqual({ before: 's', key: 'o', after: 'l' });
    expect(at(2)).toEqual({ before: 'el', key: '␣', after: '' });
    expect(at(10)).toEqual({ before: 'sal', key: 'e', after: '' });
  });

  it('las letras sueltas no llevan cartel', () => {
    const [target] = upcoming({ kind: 'key', items: ['f'] });
    expect(target && wordAt(target)).toBeNull();
  });
});

it('solo el globo dorado tiene su forma', () => {
  const plain = Array.from({ length: 10 }, (_, index) => shapeOf(index, false));
  expect(plain).not.toContain(GOLD_SHAPE);
  expect(new Set(plain).size).toBe(SHAPES.length - 1);
  expect(shapeOf(0, true)).toBe(GOLD_SHAPE);
});
