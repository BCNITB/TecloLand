import { getLocale } from '../../i18n';
import type { Profile } from './model';

/** Con menos pulsaciones no se dice nada de una tecla. */
export const MIN_PRESSES = 8;
const KNOWN = 0.9;
const MAX_PRACTICE = 4;

export interface KeySummary {
  /** Teclas que ya salen casi siempre. */
  known: readonly string[];
  /** Las que más cuestan primero; pocas, para no abrumar. */
  practice: readonly string[];
}

export function summarizeKeys(keyStats: Profile['keyStats']): KeySummary {
  const locale = getLocale();
  const keys = Object.entries(keyStats)
    .map(([key, { hits, misses }]) => ({ key, total: hits + misses, accuracy: hits / (hits + misses) }))
    .filter(({ total }) => total >= MIN_PRESSES)
    .sort((a, b) => a.accuracy - b.accuracy || a.key.localeCompare(b.key, locale));
  const known = keys.filter(({ accuracy }) => accuracy >= KNOWN).map(({ key }) => key);
  const practice = keys.filter(({ accuracy }) => accuracy < KNOWN).map(({ key }) => key);
  return {
    known: known.sort((a, b) => a.localeCompare(b, locale)),
    practice: practice.slice(0, MAX_PRACTICE),
  };
}
