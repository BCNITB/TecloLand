import { describe, expect, it } from 'vitest';
import raw from '../../data/lessons/es/home-01-fj.json' with { type: 'json' };
import { LOCALES } from '../../i18n';
import { ES_LAYOUT, keySequence } from '../input/layout';
import { keyMessage } from '../voice/messages';
import { lessonsFor, ownLessons, withFallback } from './catalog';
import { MAX_GAP_MS } from './metrics';
import { parseLesson } from './parse';
import { applyResult, isUnlocked, nextLesson } from './progress';
import { createSession } from './session';
import type { Exercise, Lesson, SessionEvent, SessionResult } from './types';

const LESSONS = lessonsFor('es');

const lessonWith = (...exercises: Exercise[]): Lesson => ({ ...parseLesson(raw), exercises });
const keys = (...items: string[]): Exercise => ({ id: 'e', kind: 'key', items, repeat: 1 });
const char = (key: string) => ({ type: 'char', key }) as const;

function result(patch: Partial<SessionResult> = {}): SessionResult {
  return { lessonId: 'home-01-fj', hits: 1, misses: 0, accuracy: 1, cpm: 10, keys: {}, ...patch };
}

it('la sesión adelanta las teclas siguientes', () => {
  const session = createSession(lessonWith(keys('f', 'j', 'f')));
  session.press(char('f'));
  expect(session.upcoming(5).map(({ key }) => key)).toEqual(['j', 'f']);
  expect(session.upcoming(1)).toEqual([session.target]);
});

describe('contenido', () => {
  it('ids y orden no se repiten, y hay una lección abierta desde el principio', () => {
    expect(new Set(LESSONS.map(({ id }) => id)).size).toBe(LESSONS.length);
    expect(new Set(LESSONS.map(({ order }) => order)).size).toBe(LESSONS.length);
    expect(nextLesson(LESSONS, {})?.id).toBe('home-01-fj');
  });

  // Lo propio de cada lengua.
  it.each([
    ['es', 'áéíóúü', []],
    ['gl', 'áéíóúü', ['nh', 'ch', 'll']],
    ['ca', "àèéíïòóúüç·'", ['ny', 'tx', 'ix', 'l·l']],
    ['eu', '', ['tx', 'ts', 'tz']],
  ] as const)('%s: 30 lecciones propias, con todas sus letras y cifras', (locale, accents, digraphs) => {
    const lessons = ownLessons(locale);
    expect(lessons).toHaveLength(30);
    const taught = new Set(lessons.flatMap(({ newKeys }) => newKeys));
    for (const key of `abcdefghijklmnñopqrstuvwxyz0123456789${accents}`) expect(taught).toContain(key);
    const texts = lessons.flatMap(({ exercises }) => exercises.flatMap(({ items }) => items)).join(' ');
    for (const pair of digraphs) expect(texts).toContain(pair);
  });

  it('en euskara no hay tildes ni eñes en las palabras', () => {
    const words = ownLessons('eu').flatMap(({ exercises }) => exercises.filter(({ kind }) => kind !== 'key'));
    expect(words.flatMap(({ items }) => items).join('')).toMatch(/^[a-zA-Z0-9 .,?!]+$/);
  });

  // Las propias de cada idioma; las que faltan son las de castellano.
  const own = LOCALES.flatMap((locale) =>
    ownLessons(locale).map((lesson) => [`${locale}/${lesson.id}`, lesson, lessonsFor(locale)] as const),
  );

  it.each(own)('%s: se puede escribir y nombrar', (_, lesson, route) => {
    const earlier = route.filter(({ order }) => order < lesson.order);
    expect(earlier.map(({ id }) => id)).toEqual(expect.arrayContaining([...lesson.unlock.requires]));
    const known = new Set([...earlier, lesson].flatMap(({ newKeys }) => newKeys));
    for (const { kind, items } of lesson.exercises) {
      for (const key of kind === 'key' ? items : items.flatMap((item) => [...item.normalize('NFC')])) {
        // Con Mayús ya enseñada, vale la mayúscula de una letra conocida.
        expect(known).toContain(known.has('Shift') && !known.has(key) ? key.toLowerCase() : key);
        expect(keySequence(ES_LAYOUT, key)).not.toEqual([]);
        expect(keyMessage(key)).not.toBeNull();
      }
    }
  });
});

describe('idiomas', () => {
  const shape = ({ id, order, stage, titleKey, introKey, unlock, games }: Lesson) => ({
    id,
    order,
    stage,
    titleKey,
    introKey,
    unlock,
    games,
  });

  it.each(LOCALES)('%s: mismos ids, orden y ruta que en castellano', (locale) => {
    expect(lessonsFor(locale).map(shape)).toEqual(LESSONS.map(shape));
    const known = LESSONS.map(({ id }) => id);
    for (const { id, lang } of ownLessons(locale)) {
      expect(known).toContain(id);
      expect(lang).toBe(locale);
    }
  });

  it('lo que falta en un idioma sale en castellano y lo dice', () => {
    const [first, second] = LESSONS;
    if (!first || !second) throw new Error('sin lecciones');
    const route = withFallback([first, second], [{ ...second, lang: 'gl' }]);
    expect(route.map(({ id, lang }) => [id, lang])).toEqual([
      [first.id, 'es'],
      [second.id, 'gl'],
    ]);
  });

  it('la sesión lleva el idioma de su lección', () => {
    expect(LESSONS[0] && createSession(LESSONS[0]).lang).toBe('es');
    expect(createSession(lessonWith(keys('f'))).lang).toBeUndefined();
  });
});

describe('parseLesson', () => {
  it.each([
    ['lesson', null],
    ['schemaVersion', { ...raw, schemaVersion: 2 }],
    ['order', { ...raw, order: 0 }],
    ['titleKey', { ...raw, titleKey: 'no.existe' }],
    ['introKey', { ...raw, introKey: 'app.name' }],
    ['exercises', { ...raw, exercises: [] }],
    ['exercises.kind', { ...raw, exercises: [{ ...raw.exercises[0], kind: 'otro' }] }],
    ['exercises.items', { ...raw, exercises: [{ ...raw.exercises[0], items: [] }] }],
    ['unlock', { ...raw, unlock: null }],
    ['games', { ...raw, games: ['otro'] }],
  ])('señala el campo %s', (field, value) => {
    expect(() => parseLesson(value)).toThrow(new Error(`Lección no válida: ${field}`));
  });
});

describe('createSession', () => {
  it('avanza con aciertos, se queda en los errores y avisa de todo', () => {
    const session = createSession(lessonWith(keys('f', 'j')));
    const events: SessionEvent['type'][] = [];
    session.subscribe(({ type }) => events.push(type));
    expect(session.total).toBe(2);
    expect(session.press(char('j'))).toBe('miss');
    expect(session.target?.key).toBe('f');
    expect(session.press(char('f'))).toBe('hit');
    expect(session.target).toMatchObject({ key: 'j', index: 1 });
    expect(session.press(char('j'))).toBe('hit');
    expect(session.target).toBeNull();
    expect(session.press(char('j'))).toBeNull();
    expect(events).toEqual(['miss', 'hit', 'target', 'hit', 'done']);
  });

  it('repite los elementos y separa palabras en caracteres compuestos', () => {
    const word = 'sí'.normalize('NFD');
    const session = createSession(
      lessonWith({ ...keys('f', 'j'), repeat: 2 }, { id: 'w', kind: 'word', items: [word], repeat: 1 }),
    );
    for (const key of 'fjfj') expect(session.press(char(key))).toBe('hit');
    expect(session.target).toMatchObject({ key: 's', item: 'sí', position: 0, exercise: 1 });
    session.press(char('s'));
    expect(session.target).toMatchObject({ key: 'í', position: 1 });
  });

  it('modificadores, acentos a medias y teclas con nombre no son errores', () => {
    const session = createSession(lessonWith(keys('á', 'Enter')));
    expect(session.press({ type: 'modifier', key: 'Shift' })).toBeNull();
    expect(session.press({ type: 'dead', key: '´' })).toBeNull();
    expect(session.press({ type: 'named', key: 'Backspace' })).toBeNull();
    expect(session.press(char('á'))).toBe('hit');
    expect(session.press(char('x'))).toBe('miss');
    expect(session.press({ type: 'named', key: 'Enter' })).toBe('hit');
  });

  it('mide precisión y ritmo sin contar la espera inicial ni las pausas largas', () => {
    let time = 60_000;
    const session = createSession(lessonWith(keys('f', 'j', 'f')), () => time);
    session.press(char('f'));
    time += 1000;
    session.press(char('x'));
    session.press(char('j'));
    time += MAX_GAP_MS * 10;
    session.press(char('f'));
    expect(session.result()).toEqual({
      lessonId: 'home-01-fj',
      hits: 3,
      misses: 1,
      accuracy: 0.75,
      cpm: 20, // 2 teclas en 6 s
      keys: {
        f: { hits: 2, misses: 0, totalMs: MAX_GAP_MS },
        j: { hits: 1, misses: 1, totalMs: 1000 },
      },
    });
  });

  it('sin pulsaciones el resultado es cero', () => {
    expect(createSession(lessonWith(keys('f'))).result()).toMatchObject({ accuracy: 0, cpm: 0 });
  });
});

describe('progreso', () => {
  it('completar abre la siguiente, sin nota mínima', () => {
    const second = LESSONS[1];
    if (!second) throw new Error('falta la lección 2');
    expect(isUnlocked(second, {})).toBe(false);
    const after = applyResult({}, result({ accuracy: 0.1 }), 'hoy');
    expect(isUnlocked(second, after)).toBe(true);
    expect(nextLesson(LESSONS, after)?.id).toBe(second.id);
  });

  it('con todo abierto, cualquier lección; la siguiente sigue siendo la primera sin terminar', () => {
    expect(LESSONS.every((lesson) => isUnlocked(lesson, {}, true))).toBe(true);
    expect(nextLesson(LESSONS, {}, true)?.id).toBe('home-01-fj');
    const skipped = applyResult({}, result({ lessonId: LESSONS[9]?.id ?? '' }), 'hoy');
    expect(nextLesson(LESSONS, skipped, true)?.id).toBe('home-01-fj');
  });

  it('conserva las mejores marcas', () => {
    const first = applyResult({}, result({ accuracy: 0.9, cpm: 20 }), 'ayer');
    const after = applyResult(first, result({ accuracy: 0.5, cpm: 30 }), 'hoy');
    expect(after['home-01-fj']).toEqual({
      completed: true,
      bestAccuracy: 0.9,
      bestCpm: 30,
      attempts: 2,
      lastPlayedAt: 'hoy',
    });
  });
});
