import { LOCALES, type Locale } from '../../i18n/locale';
import type { SpeedMetrics } from '../speedTest';

/** Mejor marca de velocidad en un idioma: sin el texto escrito. */
export interface SpeedBest {
  readonly netWpm: number;
  readonly accuracy: number;
  readonly at: string;
}

export type SpeedBests = Readonly<Partial<Record<Locale, SpeedBest>>>;

/** Por debajo de este acierto la marca no cuenta: correr no sirve si no se acierta. */
export const MIN_BEST_ACCURACY = 80;
/** Unas pocas letras muy rápidas darían una velocidad irreal. */
export const MIN_BEST_MS = 10_000;

/** La marca nueva, o `null` si no mejora la anterior. */
export function betterSpeed(
  before: SpeedBest | undefined,
  { netWpm, accuracyPercent, elapsedMs }: Pick<SpeedMetrics, 'netWpm' | 'accuracyPercent' | 'elapsedMs'>,
  now: Date,
): SpeedBest | null {
  if (accuracyPercent < MIN_BEST_ACCURACY || netWpm <= 0 || elapsedMs < MIN_BEST_MS) return null;
  if (before && before.netWpm >= netWpm) return null;
  return { netWpm, accuracy: accuracyPercent, at: now.toISOString() };
}

function finite(value: unknown, max: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? Math.min(Math.max(value, 0), max) : 0;
}

/** Lo dañado se descarta; ausente = `{}`. */
export function parseSpeedBests(value: unknown): SpeedBests {
  const raw = typeof value === 'object' && value !== null ? (value as Record<string, unknown>) : {};
  return Object.fromEntries(
    LOCALES.flatMap((locale): [Locale, SpeedBest][] => {
      const entry = raw[locale] as Record<string, unknown> | undefined;
      const netWpm = finite(entry?.netWpm, 1000);
      if (!entry || netWpm <= 0) return [];
      const at = typeof entry.at === 'string' ? entry.at : '';
      return [[locale, { netWpm, accuracy: finite(entry.accuracy, 100), at }]];
    }),
  );
}
