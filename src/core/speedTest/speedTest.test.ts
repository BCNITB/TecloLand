import { describe, expect, it } from 'vitest';
import { LOCALES } from '../../i18n/locale';
import { ES_LAYOUT, keySequence } from '../input/layout';
import { compare } from './compare';
import { measure } from './metrics';
import { createSpeedSession, timeLimitMs } from './session';
import { findSpeedText, parseSpeedTexts, pickSpeedText, speedTextsFor } from './texts';
import type { Segment, SpeedText } from './types';

/** Segmentos en texto corto: «=a», «~a>b», «+x», «-x». */
const show = (segments: Segment[]) =>
  segments
    .map((s) =>
      s.kind === 'ok'
        ? `=${s.expected}`
        : s.kind === 'substituted'
          ? `~${s.expected}>${s.typed}`
          : s.kind === 'extra'
            ? `+${s.typed}`
            : `-${s.expected}`,
    )
    .join(' ');

const sample = (text: string): SpeedText => ({ id: 't', ageLevel: '6-8', text, lang: 'es' });

describe('compare', () => {
  it('igual: todo correcto', () => {
    const result = compare('hola', 'hola');
    expect(show(result.segments)).toBe('=h =o =l =a');
    expect(result.errors).toBe(0);
  });

  it('una letra de menos no arrastra el resto', () => {
    const result = compare('casa grande', 'cas grande');
    expect(result.errors).toBe(1);
    expect(result.missing).toBe(1);
    expect(result.segments.filter((s) => s.kind === 'ok')).toHaveLength(10);
  });

  it('una letra de más es sobrante', () => {
    const result = compare('sol', 'soll');
    expect(show(result.segments)).toBe('=s =o =l +l');
    expect(result.extra).toBe(1);
  });

  it('empate: sustituir antes que sobrar y faltar', () => {
    expect(show(compare('pan', 'pon').segments)).toBe('=p ~a>o =n');
    expect(compare('ab', 'ba').errors).toBe(2);
    expect(compare('ab', 'ba').substituted).toBe(2);
  });

  it('tildes, Ñ y mayúsculas son caracteres distintos', () => {
    expect(show(compare('camión', 'camion').segments)).toContain('~ó>o');
    expect(show(compare('niño', 'nino').segments)).toContain('~ñ>n');
    expect(show(compare('Ana', 'ana').segments)).toBe('~A>a =n =a');
  });

  it('NFC: la tilde descompuesta cuenta como un carácter', () => {
    const decomposed = 'camión';
    const result = compare('camión', decomposed);
    expect(result.errors).toBe(0);
    expect(result.typedLength).toBe(6);
  });

  it('espacio doble: un sobrante', () => {
    const result = compare('mi casa', 'mi  casa');
    expect(result.errors).toBe(1);
    expect(show(result.segments)).toContain('+ ');
  });

  it('textos vacíos', () => {
    expect(compare('', '').errors).toBe(0);
    expect(compare('', '').segments).toEqual([]);
    expect(compare('abc', '').missing).toBe(3);
    expect(compare('', 'xy').extra).toBe(2);
  });

  it('parcial: el final no alcanzado no cuenta', () => {
    const result = compare('el perro corre', 'el pero', { partial: true });
    expect(result.originalLength).toBe(8);
    expect(result.errors).toBe(1);
    expect(compare('abc', '', { partial: true }).errors).toBe(0);
  });

  it('parcial: con empate se considera alcanzado más original', () => {
    const result = compare('abcdef', 'abx', { partial: true });
    expect(show(result.segments)).toBe('=a =b ~c>x');
  });

  it('300 × 400 caracteres en poco tiempo', () => {
    const original = 'la casa azul '.repeat(23).slice(0, 300);
    const typed = 'la csa azull '.repeat(31).slice(0, 400);
    const start = performance.now();
    compare(original, typed);
    expect(performance.now() - start).toBeLessThan(200);
  });
});

describe('measure', () => {
  it('ppm, netas, cpm y porcentajes', () => {
    const metrics = measure(compare('a'.repeat(50), `${'a'.repeat(45)}bbbbb`), 60_000);
    expect(metrics.errors).toBe(5);
    expect(metrics.errorPercent).toBe(10);
    expect(metrics.accuracyPercent).toBe(90);
    expect(metrics.wpm).toBe(10);
    expect(metrics.netWpm).toBe(5);
    expect(metrics.cpm).toBe(50);
  });

  it('el % de error usa la longitud mayor', () => {
    expect(measure(compare('abcd', 'abcdefgh'), 1000).errorPercent).toBe(50);
  });

  it('sin texto o sin tiempo, ceros sin dividir por cero', () => {
    expect(measure(compare('', ''), 0)).toMatchObject({
      errors: 0,
      errorPercent: 0,
      accuracyPercent: 0,
      wpm: 0,
      netWpm: 0,
      cpm: 0,
    });
    expect(measure(compare('abc', 'abc'), 0).wpm).toBe(0);
  });

  it('las netas no bajan de 0', () => {
    expect(measure(compare('aaaaa', 'bbbbb'), 60_000).netWpm).toBe(0);
  });
});

describe('createSpeedSession', () => {
  const clock = () => {
    let time = 1000;
    return { now: () => time, advance: (ms: number) => (time += ms) };
  };

  it('el reloj empieza en la primera pulsación y acaba con el texto', () => {
    const c = clock();
    const session = createSpeedSession(sample('sol'), { now: c.now });
    c.advance(5000);
    session.backspace();
    expect(session.started).toBe(false);
    session.type('s');
    c.advance(1000);
    session.type('o');
    c.advance(1000);
    session.type('l');
    expect(session.done).toBe(true);
    expect(session.endReason).toBe('complete');
    expect(session.result().elapsedMs).toBe(2000);
    session.type('x');
    expect(session.typed).toBe('sol');
  });

  it('Retroceso libre: lo corregido no cuenta', () => {
    const session = createSpeedSession(sample('pan'));
    for (const key of ['p', 'o']) session.type(key);
    session.backspace();
    for (const key of ['a', 'n']) session.type(key);
    expect(session.result().errors).toBe(0);
  });

  it('Intro termina y lo no escrito no cuenta como error', () => {
    const session = createSpeedSession(sample('el perro'));
    session.type('el');
    session.type('\n');
    expect(session.typed).toBe('el');
    session.finish();
    expect(session.endReason).toBe('enter');
    expect(session.result().errors).toBe(0);
  });

  it('límite de tiempo: para, recorta el tiempo y compara lo alcanzado', () => {
    const c = clock();
    const session = createSpeedSession(sample('el perro corre'), { limitMs: 60_000, now: c.now });
    session.type('el');
    c.advance(30_000);
    expect(session.remainingMs()).toBe(30_000);
    session.type(' pero');
    c.advance(40_000);
    session.type('x');
    expect(session.done).toBe(true);
    const result = session.result();
    expect(result.timedOut).toBe(true);
    expect(result.elapsedMs).toBe(60_000);
    expect(result.typed).toBe('el pero');
    expect(result.errors).toBe(1);
    expect(session.remainingMs()).toBe(0);
  });

  it('timeLimitMs respeta «sin límite de tiempo»', () => {
    expect(timeLimitMs(2, true)).toBeNull();
    expect(timeLimitMs(null, false)).toBeNull();
    expect(timeLimitMs(3, false)).toBe(180_000);
  });
});

describe('textos', () => {
  it.each(LOCALES)('%s: 5 por edad, 80-300 caracteres y todo se teclea', (locale) => {
    const texts = speedTextsFor(locale);
    expect(speedTextsFor(locale, '6-8')).toHaveLength(5);
    expect(speedTextsFor(locale, '9-12')).toHaveLength(5);
    expect(new Set(texts.map((t) => t.id)).size).toBe(texts.length);
    for (const { text, lang } of texts) {
      expect(lang).toBe(locale);
      expect([...text].length, text).toBeGreaterThanOrEqual(80);
      expect([...text].length, text).toBeLessThanOrEqual(300);
      expect(text).not.toMatch(/\s{2}|^\s|\s$/);
      const missing = [...text].filter((char) => keySequence(ES_LAYOUT, char).length === 0);
      expect(missing, text).toEqual([]);
    }
  });

  it('busca por id y elige otro distinto', () => {
    expect(findSpeedText('es', 'young-1')?.lang).toBe('es');
    expect(findSpeedText('es', 'nope')).toBeUndefined();
    const texts = speedTextsFor('es', '6-8');
    expect(pickSpeedText(texts, 'young-1', () => 0)?.id).toBe('young-2');
    expect(pickSpeedText([], undefined)).toBeUndefined();
  });

  it('rechaza datos mal formados', () => {
    expect(() => parseSpeedTexts({}, 'es')).toThrow();
    expect(() => parseSpeedTexts({ texts: [{ id: 'a', ageLevel: '5', text: 'x' }] }, 'es')).toThrow();
  });
});
