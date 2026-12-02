import type { Locale } from '../../i18n';
import type { KeyPress, Unsubscribe } from '../input/types';
import { createMetrics } from './metrics';
import type { Lesson, SessionEvent, SessionResult, SessionTarget } from './types';

export interface Session {
  /** `null` al terminar. */
  readonly target: SessionTarget | null;
  /** La tecla de ahora y las siguientes, como mucho `count`. */
  upcoming(count: number): readonly SessionTarget[];
  /** Idioma de las palabras, si se sabe. */
  readonly lang?: Locale;
  /** Teclas de toda la lección. */
  readonly total: number;
  /** `null` si la pulsación no cuenta. */
  press(press: Pick<KeyPress, 'type' | 'key'>): 'hit' | 'miss' | null;
  result(): SessionResult;
  subscribe(fn: (event: SessionEvent) => void): Unsubscribe;
}

function buildTargets(lesson: Lesson): SessionTarget[] {
  const targets: SessionTarget[] = [];
  lesson.exercises.forEach(({ kind, items, repeat }, exercise) => {
    for (let round = 0; round < repeat; round += 1) {
      for (const raw of items) {
        const item = raw.normalize('NFC');
        (kind === 'key' ? [item] : [...item]).forEach((key, position) => {
          targets.push({ key, kind, item, position, exercise, index: targets.length });
        });
      }
    }
  });
  return targets;
}

/** Estado de una lección, sin UI. `now` da milisegundos. */
export function createSession(lesson: Lesson, now: () => number = () => performance.now()): Session {
  const targets = buildTargets(lesson);
  const listeners = new Set<(event: SessionEvent) => void>();
  const metrics = createMetrics();
  let index = 0;

  function emit(event: SessionEvent) {
    for (const fn of listeners) fn(event);
  }

  return {
    get target() {
      return targets[index] ?? null;
    },
    upcoming: (count) => targets.slice(index, index + count),
    lang: lesson.lang,
    total: targets.length,
    press({ type, key }) {
      const target = targets[index];
      if (!target || type === 'modifier' || type === 'dead') return null;
      if (key === target.key) {
        metrics.hit(key, now());
        index += 1;
        emit({ type: 'hit', target, key });
        const next = targets[index];
        if (next) emit({ type: 'target', target: next });
        else emit({ type: 'done', result: metrics.result(lesson.id) });
        return 'hit';
      }
      // Borrar, flechas o Intro por costumbre no son un error.
      if (type === 'named') return null;
      metrics.miss(target.key);
      emit({ type: 'miss', target, key });
      return 'miss';
    },
    result: () => metrics.result(lesson.id),
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}
