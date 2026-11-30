import type { DeviceVoice } from '../../core/voice';
import { isLocale, LOCALE_NAMES, LOCALES, type Locale } from '../../i18n/locale';

function nameOf(language: string, locale: Locale): string {
  if (isLocale(language)) return LOCALE_NAMES[language];
  try {
    return new Intl.DisplayNames([locale, 'es'], { type: 'language' }).of(language) ?? language;
  } catch {
    return language; // código que no es válido
  }
}

/** Voces por idioma: primero el de la interfaz, luego los de la app y después los demás, por nombre. */
export function byLanguage(voices: readonly DeviceVoice[], locale: Locale) {
  const groups = new Map<string, DeviceVoice[]>();
  for (const voice of voices) groups.set(voice.language, [...(groups.get(voice.language) ?? []), voice]);
  const first: readonly string[] = [locale, ...LOCALES];
  const rank = (code: string) => (first.includes(code) ? first.indexOf(code) : first.length);
  return [...groups]
    .map(([code, items]) => ({ code, language: nameOf(code, locale), items }))
    .sort((a, b) => rank(a.code) - rank(b.code) || a.language.localeCompare(b.language, locale));
}
