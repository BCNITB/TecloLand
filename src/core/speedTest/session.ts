import { chars, compare } from './compare';
import { measure } from './metrics';
import type { SpeedResult, SpeedText } from './types';

/** Límites que se pueden elegir, en minutos. */
export const TIME_LIMITS = [1, 2, 3] as const;
export type TimeLimit = (typeof TIME_LIMITS)[number];

/** Con «sin límite de tiempo» encendido, nunca hay límite. */
export function timeLimitMs(minutes: TimeLimit | null, noTimeLimits: boolean): number | null {
  return noTimeLimits || minutes === null ? null : minutes * 60_000;
}

export interface SpeedSessionOptions {
  limitMs?: number | null;
  now?: () => number;
}

export type EndReason = 'complete' | 'enter' | 'time';

export interface SpeedSession {
  readonly text: SpeedText;
  readonly typed: string;
  readonly started: boolean;
  readonly done: boolean;
  readonly endReason: EndReason | null;
  /** Añade lo escrito (un carácter o una tecla muerta ya compuesta). Arranca el reloj. */
  type(input: string): void;
  /** Retroceso libre: borra el último carácter; lo corregido no cuenta como error. */
  backspace(): void;
  /** Intro: termina con lo escrito hasta ahora. */
  finish(): void;
  /** Mira el reloj; devuelve `true` si el tiempo acaba de agotarse. */
  tick(): boolean;
  elapsedMs(): number;
  /** Tiempo que queda, o `null` sin límite. */
  remainingMs(): number | null;
  result(): SpeedResult;
}

export function createSpeedSession(text: SpeedText, options: SpeedSessionOptions = {}): SpeedSession {
  const now = options.now ?? (() => performance.now());
  const limit = options.limitMs ?? null;
  const length = chars(text.text).length;
  let typed: string[] = [];
  let startedAt: number | null = null;
  let endedAt: number | null = null;
  let endReason: EndReason | null = null;

  const end = (reason: EndReason, at: number) => {
    if (endReason) return;
    endReason = reason;
    endedAt = startedAt === null ? at : Math.max(startedAt, at);
  };
  const elapsed = () => {
    if (startedAt === null) return 0;
    const spent = (endedAt ?? now()) - startedAt;
    return limit === null ? spent : Math.min(spent, limit);
  };
  const tick = () => {
    if (endReason || limit === null || startedAt === null || now() - startedAt < limit) return false;
    end('time', startedAt + limit);
    return true;
  };

  return {
    text,
    get typed() {
      return typed.join('');
    },
    get started() {
      return startedAt !== null;
    },
    get done() {
      return endReason !== null;
    },
    get endReason() {
      return endReason;
    },
    type(input) {
      if (endReason || tick()) return;
      const added = chars(input).filter((char) => char !== '\n' && char !== '\r');
      if (added.length === 0) return;
      startedAt ??= now();
      typed = [...typed, ...added].slice(0, length);
      if (typed.length >= length) end('complete', now());
    },
    backspace() {
      if (endReason || tick()) return;
      typed = typed.slice(0, -1);
    },
    finish() {
      if (tick()) return;
      end('enter', now());
    },
    tick,
    elapsedMs: elapsed,
    remainingMs() {
      if (limit === null) return null;
      return Math.max(0, limit - elapsed());
    },
    result() {
      const typedText = typed.join('');
      // Lo no alcanzado (tiempo o Intro) no cuenta como error: nunca castigar por parar.
      const comparison = compare(text.text, typedText, { partial: endReason !== 'complete' });
      return {
        ...measure(comparison, elapsed()),
        comparison,
        text,
        typed: typedText,
        timedOut: endReason === 'time',
      };
    },
  };
}
