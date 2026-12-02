import type { Comparison, SpeedMetrics } from './types';

/** Caracteres por palabra en ppm. */
export const WORD_LENGTH = 5;

/**
 * Errores = sustituidos + sobrantes + faltan; % de error sobre la mayor de las dos longitudes.
 * ppm = (escritos / 5) / min; netas = max(0, ppm − errores / min). Sin texto o sin tiempo, ceros.
 */
export function measure(comparison: Comparison, elapsedMs: number): SpeedMetrics {
  const { errors, originalLength, typedLength } = comparison;
  const longest = Math.max(originalLength, typedLength);
  const errorPercent = longest === 0 ? 0 : Math.min(100, (errors / longest) * 100);
  const accuracyPercent = longest === 0 ? 0 : 100 - errorPercent;
  const minutes = Math.max(0, elapsedMs) / 60_000;
  const perMinute = (count: number) => (minutes === 0 ? 0 : count / minutes);
  const wpm = perMinute(typedLength / WORD_LENGTH);
  return {
    errors,
    errorPercent,
    accuracyPercent,
    wpm,
    netWpm: Math.max(0, wpm - perMinute(errors)),
    cpm: perMinute(typedLength),
    elapsedMs: Math.max(0, elapsedMs),
  };
}
