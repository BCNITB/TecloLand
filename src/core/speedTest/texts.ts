import type { Locale } from '../../i18n/locale';
import { SETTING_OPTIONS } from '../settings/model';
import type { AgeLevel, SpeedText } from './types';

const files = import.meta.glob<unknown>('../../data/speedTests/*.json', { eager: true, import: 'default' });

function isAgeLevel(value: unknown): value is AgeLevel {
  return (SETTING_OPTIONS.ageLevel as readonly unknown[]).includes(value);
}

/** Lee `{ texts: [{ id, ageLevel, text }] }`; lanza si la forma no vale (lo vigilan los tests). */
export function parseSpeedTexts(data: unknown, lang: Locale): SpeedText[] {
  const list = (data as { texts?: unknown } | null)?.texts;
  if (!Array.isArray(list)) throw new Error(`speedTests/${lang}: falta «texts»`);
  return list.map((item: unknown, index) => {
    const { id, ageLevel, text } = (item ?? {}) as Record<string, unknown>;
    if (typeof id !== 'string' || !id || !isAgeLevel(ageLevel) || typeof text !== 'string' || !text.trim()) {
      throw new Error(`speedTests/${lang}: texto ${index} no válido`);
    }
    return { id, ageLevel, text: text.normalize('NFC'), lang };
  });
}

const cache = new Map<Locale, readonly SpeedText[]>();

/** Textos de un idioma; con `ageLevel`, solo los de esa edad. */
export function speedTextsFor(locale: Locale, ageLevel?: AgeLevel): readonly SpeedText[] {
  let all = cache.get(locale);
  if (!all) {
    const entry = Object.entries(files).find(([path]) => path.endsWith(`/${locale}.json`));
    all = entry ? parseSpeedTexts(entry[1], locale) : [];
    cache.set(locale, all);
  }
  return ageLevel ? all.filter((text) => text.ageLevel === ageLevel) : all;
}

export function findSpeedText(locale: Locale, id: string): SpeedText | undefined {
  return speedTextsFor(locale).find((text) => text.id === id);
}

/** Otro texto al azar, distinto del anterior si hay más de uno. */
export function pickSpeedText(
  texts: readonly SpeedText[],
  previousId?: string,
  random: () => number = Math.random,
): SpeedText | undefined {
  const options = texts.length > 1 ? texts.filter((text) => text.id !== previousId) : texts;
  return options[Math.floor(random() * options.length)];
}
