import type { Locale, MessageKey } from '../../i18n';
import type { VoiceKey } from '../voice/types';

export const STAGES = ['home', 'top', 'bottom', 'numbers', 'capsAccents', 'words', 'phrases'] as const;
export const KINDS = ['key', 'word', 'phrase'] as const;
export const GAMES = ['balloons', 'race', 'catch', 'magicWords'] as const;

export type ExerciseKind = (typeof KINDS)[number];

export interface Exercise {
  id: string;
  /** `key`: cada elemento es un `event.key`; en los demás se escribe carácter a carácter. */
  kind: ExerciseKind;
  items: readonly string[];
  repeat: number;
}

export interface Lesson {
  schemaVersion: 1;
  id: string;
  order: number;
  /** Idioma de sus palabras: lo pone el catálogo. Las añadidas no lo tienen. */
  lang?: Locale;
  /** `custom`: añadida desde un archivo, fuera de la ruta. */
  stage: (typeof STAGES)[number] | 'custom';
  /** Título libre de las añadidas; las de la ruta usan `titleKey`. */
  title?: string;
  titleKey: MessageKey;
  introKey: VoiceKey;
  newKeys: readonly string[];
  exercises: readonly Exercise[];
  unlock: { requires: readonly string[] };
  games: readonly (typeof GAMES)[number][];
}

export interface SessionTarget {
  /** `event.key` que se pide ahora. */
  key: string;
  kind: ExerciseKind;
  /** Elemento completo y posición de `key` en él (en caracteres). */
  item: string;
  position: number;
  /** Índice del ejercicio y de la tecla dentro de la lección. */
  exercise: number;
  index: number;
}

export interface KeyStat {
  hits: number;
  misses: number;
  totalMs: number;
}

export interface SessionResult {
  lessonId: string;
  hits: number;
  misses: number;
  accuracy: number; // 0..1
  cpm: number; // teclas por minuto
  keys: Readonly<Record<string, KeyStat>>;
}

export type SessionEvent =
  | { type: 'hit' | 'miss'; target: SessionTarget; key: string }
  | { type: 'target'; target: SessionTarget }
  | { type: 'done'; result: SessionResult };

export interface LessonProgress {
  completed: boolean;
  bestAccuracy: number;
  bestCpm: number;
  attempts: number;
  lastPlayedAt: string;
}

export type ProgressMap = Readonly<Partial<Record<string, LessonProgress>>>;
