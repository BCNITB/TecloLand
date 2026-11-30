import { describe, expect, it } from 'vitest';
import { createCustomLessons, CUSTOM_KEY, MAX_BYTES, MAX_LESSONS, type TextFile } from './store';
import { decodeText, MAX_LINE, MAX_LINES, MAX_TITLE, parseTextLesson } from './txt';

function file(name: string, content: string, size?: number): TextFile {
  const bytes = new Uint8Array(new TextEncoder().encode(content));
  return { name, size: size ?? bytes.length, arrayBuffer: () => Promise.resolve(bytes.slice().buffer) };
}

function memory() {
  const data = new Map<string, string>();
  return {
    data,
    storage: {
      getItem: (key: string) => data.get(key) ?? null,
      setItem: (key: string, value: string) => void data.set(key, value),
    },
  };
}

function open(storage = memory().storage) {
  let count = 0;
  return createCustomLessons(storage, () => `n${(count += 1)}`);
}

describe('parseTextLesson', () => {
  it('separa letras, palabras y frases; la línea en blanco abre otro ejercicio', () => {
    const lesson = parseTextLesson('# Animales\r\na\nñ\ngato\n\npingüino\n  el   búho canta ', 'x.txt');
    expect(lesson?.title).toBe('Animales');
    expect(lesson?.skipped).toBe(0);
    expect(lesson?.exercises.map(({ kind, items }) => [kind, items])).toEqual([
      ['key', ['a', 'ñ']],
      ['word', ['gato']],
      ['word', ['pingüino']],
      ['phrase', ['el búho canta']],
    ]);
  });

  it('sin título usa el nombre del archivo, y «#» a solas es una tecla', () => {
    const lesson = parseTextLesson('#\nsol', 'Mi lista.TXT');
    expect(lesson?.title).toBe('Mi lista');
    expect(lesson?.exercises[0]?.items).toEqual(['#']);
    expect([...(parseTextLesson('sol', `${'t'.repeat(99)}.txt`)?.title ?? '')]).toHaveLength(MAX_TITLE);
  });

  it('cambia los signos tipográficos y compone las tildes', () => {
    const lesson = parseTextLesson(`“hola” – sí…\n${'café'.normalize('NFD')}`, 'x.txt');
    expect(lesson?.exercises.flatMap(({ items }) => items)).toEqual(['"hola" - sí...', 'café']);
  });

  it('la ele geminada catalana se escribe con punto volado', () => {
    const lesson = parseTextLesson(['coŀlegi', 'COĿLEGI', 'col·legi'].join('\n'), 'x.txt');
    expect(lesson?.exercises[0]?.items).toEqual(['col·legi', 'COL·LEGI', 'col·legi']);
    expect(lesson?.skipped).toBe(0);
  });

  it('cuenta lo que no se puede escribir o no cabe', () => {
    const lines = ['sol', '太陽', '🙂', 'a'.repeat(MAX_LINE + 1), ...Array<string>(MAX_LINES).fill('luna')];
    const lesson = parseTextLesson(lines.join('\n'), 'x.txt');
    expect(lesson?.skipped).toBe(4);
    expect(lesson?.exercises.flatMap(({ items }) => items)).toHaveLength(MAX_LINES);
    expect(parseTextLesson('\n# Solo título\n太', 'x.txt')).toBeNull();
  });
});

it('entiende UTF-8 (con marca) y la codificación antigua de Windows', () => {
  expect(decodeText(new Uint8Array([0xef, 0xbb, 0xbf, 0xc3, 0xb1]))).toBe('ñ');
  expect(decodeText(new Uint8Array([0x70, 0x69, 0xf1, 0x61]))).toBe('piña');
});

describe('lecciones añadidas', () => {
  it('se guardan, se encuentran y se quitan', async () => {
    const { storage } = memory();
    const added = await open(storage).add(file('a.txt', 'sol\nluna'));
    expect(added).toMatchObject({ skipped: 0, lesson: { id: 'custom-n1', title: 'a', stage: 'custom' } });
    const again = open(storage);
    expect(again.find('custom-n1')?.games).toContain('magicWords');
    expect(again.isPersistent()).toBe(true);
    again.remove('custom-n1');
    expect(open(storage).all()).toEqual([]);
  });

  it('solo con letras no hay Palabras mágicas', async () => {
    const result = await open().add(file('a.txt', 'a\ns'));
    expect('lesson' in result && result.lesson.games).toEqual(['balloons', 'race', 'catch']);
  });

  it('ve lo que añade otra pestaña y no lo pisa', async () => {
    const { storage } = memory();
    const one = createCustomLessons(storage, () => 'uno');
    const two = createCustomLessons(storage, () => 'dos');
    expect(two.all()).toEqual([]);
    await one.add(file('a.txt', 'sol'));
    await two.add(file('b.txt', 'luna'));
    expect(one.all().map(({ title }) => title)).toEqual(['a', 'b']);
  });

  it.each([
    ['type', file('a.docx', 'sol')],
    ['size', file('a.txt', 'sol', MAX_BYTES + 1)],
    ['empty', file('a.txt', ' \n')],
    ['read', file('a.txt', 's\0o\0l\0')],
    ['read', { ...file('a.txt', ''), arrayBuffer: () => Promise.reject(new Error('roto')) }],
  ])('explica el problema: %s', async (error, bad) => {
    const lessons = open();
    expect(await lessons.add(bad)).toEqual({ error });
    expect(lessons.all()).toEqual([]);
  });

  it('tiene un máximo', async () => {
    const lessons = open();
    for (let index = 0; index < MAX_LESSONS; index += 1) await lessons.add(file('a.txt', 'sol'));
    expect(await lessons.add(file('a.txt', 'sol'))).toEqual({ error: 'full' });
  });

  it('ignora lo dañado', () => {
    const { storage, data } = memory();
    data.set(CUSTOM_KEY, '[{"id":"home-01-fj","name":"a","text":"sol"},7]');
    expect(open(storage).all()).toEqual([]);
    data.set(CUSTOM_KEY, '{');
    expect(open(storage).all()).toEqual([]);
  });

  it('sin sitio, duran la visita', async () => {
    const setItem = () => {
      throw new Error('sin sitio');
    };
    const lessons = open({ ...memory().storage, setItem });
    await lessons.add(file('a.txt', 'sol'));
    expect(lessons.isPersistent()).toBe(false);
    expect(lessons.all()).toHaveLength(1);
  });
});
