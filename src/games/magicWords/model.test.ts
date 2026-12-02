import { describe, expect, it } from 'vitest';
import { createSession, lessonsFor } from '../../core/lessons';
import { CREATURES, GOBLINS } from '../../core/rewards/creatures';
import { WAIT_MS, WORLD } from '../shared/layout';
import { creatureLayers } from './creatures';
import { lettersAt, madeBy, planSpells, spellAt, STEPS, stepsShown, tileX, wordY } from './model';

const LESSONS = lessonsFor('es');

function planOf(kind: 'key' | 'word' | 'phrase', items: string[], repeat = 1) {
  const [lesson] = LESSONS;
  if (!lesson) throw new Error('sin lecciones');
  const exercises = [{ id: 'e1', kind, items, repeat }];
  const session = createSession({ ...lesson, exercises });
  return planSpells(session.upcoming(session.total), session.lang);
}

describe('hechizos', () => {
  it('cada palabra hace su criatura', () => {
    const spells = planOf('word', ['gato', 'oso']);
    expect(spells.map(({ creature }) => creature)).toEqual(['cat', 'bear']);
    expect(spells.map(({ start }) => start)).toEqual([0, 4]);
  });

  it('en las frases, una por palabra, con su espacio y sus signos', () => {
    const spells = planOf('phrase', ['¡Mi gato come!']);
    expect(spells.map(({ letters }) => letters.join(''))).toEqual(['¡Mi ', 'gato ', 'come!']);
    expect(spells[1]?.creature).toBe('cat');
  });

  it('las letras sueltas se agrupan en duendes, sin grupos de una o dos', () => {
    const sizes = (count: number) => planOf('key', ['f'], count).map(({ letters }) => letters.length);
    expect(sizes(3)).toEqual([3]);
    expect(sizes(7)).toEqual([7]);
    expect(sizes(12)).toEqual([5, 7]);
    for (const { creature } of planOf('key', ['f', 'j'], 6)) expect(GOBLINS).toContain(creature);
  });

  it.each(LESSONS)('$id se reparte entera', (lesson) => {
    const session = createSession(lesson);
    const spells = planSpells(session.upcoming(session.total));
    expect(spells.reduce((sum, { letters }) => sum + letters.length, 0)).toBe(session.total);
    expect(madeBy(spells, session.total)).toHaveLength(spells.length);
  });

  it('se sabe cuál toca y cuáles están hechas', () => {
    const spells = planOf('word', ['gato', 'oso']);
    expect(spellAt(spells, 3)?.creature).toBe('cat');
    expect(madeBy(spells, 3)).toEqual([]);
    expect(spellAt(spells, 4)?.creature).toBe('bear');
    expect(madeBy(spells, 4)).toEqual(['cat']);
    expect(spellAt(spells, 7)).toBeUndefined();
  });

  it('una palabra larga se reparte en tramos', () => {
    expect(lettersAt({ letters: [...'hipopótamo'] }, 9)).toEqual({ letters: ['m', 'o'], at: 1 });
  });
});

describe('construcción', () => {
  it.each([1, 2, 3, 6, 12])('con %i letras crece siempre y solo al final está entera', (total) => {
    const shown = Array.from({ length: total + 1 }, (_, done) => stepsShown(done, total));
    expect(shown).toEqual([...shown].sort((a, b) => a - b));
    expect(shown[0]).toBe(0);
    expect(shown[1]).toBeGreaterThan(0);
    expect(shown.indexOf(STEPS)).toBe(total);
  });

  it.each(CREATURES)('%s tiene dibujo en cada paso', (id) => {
    const steps = new Set(creatureLayers(id, '#000000').map(({ step }) => step));
    expect([...steps].sort()).toEqual(Array.from({ length: STEPS }, (_, step) => step));
  });
});

describe('palabra', () => {
  it.each([1, 4, 8])('%i letras caben sin solaparse', (count) => {
    for (let index = 0; index < count; index += 1) {
      const { x, width } = tileX(index, count, 1.5);
      expect(x - width / 2).toBeGreaterThanOrEqual(0);
      expect(x + width / 2).toBeLessThanOrEqual(WORLD.width);
      if (index > 0) expect(x - tileX(index - 1, count, 1.5).x).toBeCloseTo(width);
    }
  });

  it('solo se va si hay movimiento', () => {
    expect(wordY(WAIT_MS, false)).toBeLessThan(-100);
    expect(wordY(WAIT_MS, true)).toBe(wordY(0, true));
  });
});
