import type { Locale } from '../../i18n/locale';
import type { Settings } from '../settings/model';

export type AgeLevel = Settings['ageLevel'];

/** Un texto para copiar. `lang` lo pone la carpeta, no el JSON. */
export interface SpeedText {
  id: string;
  ageLevel: AgeLevel;
  text: string;
  lang: Locale;
}

/** Trozo de la comparación: `expected` sale del original, `typed` de lo escrito. */
export type Segment =
  | { kind: 'ok'; expected: string; typed: string }
  | { kind: 'substituted'; expected: string; typed: string }
  | { kind: 'extra'; typed: string }
  | { kind: 'missing'; expected: string };

export type SegmentKind = Segment['kind'];

export interface Comparison {
  segments: Segment[];
  /** Caracteres del original comparados (todos, o los alcanzados si se acabó el tiempo). */
  originalLength: number;
  typedLength: number;
  substituted: number;
  extra: number;
  missing: number;
  errors: number;
}

export interface SpeedMetrics {
  errors: number;
  errorPercent: number;
  accuracyPercent: number;
  /** Palabras por minuto (palabra = 5 caracteres escritos). */
  wpm: number;
  netWpm: number;
  cpm: number;
  elapsedMs: number;
}

export interface SpeedResult extends SpeedMetrics {
  comparison: Comparison;
  text: SpeedText;
  typed: string;
  timedOut: boolean;
}
