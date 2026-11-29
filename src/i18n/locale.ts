export const LOCALES = ['gl', 'es', 'ca', 'eu'] as const;
export type Locale = (typeof LOCALES)[number];

/** Idioma de los perfiles nuevos y último recurso si falta un texto o el valor guardado no vale. */
export const DEFAULT_LOCALE: Locale = 'gl';

/** La voz y las lecciones solo existen en castellano, sea cual sea el idioma de la interfaz. */
export const VOICE_LOCALE: Locale = 'es';

/** Cada idioma, siempre con su propio nombre. */
export const LOCALE_NAMES: Readonly<Record<Locale, string>> = {
  gl: 'Galego',
  es: 'Castellano',
  ca: 'Català',
  eu: 'Euskara',
};

export function isLocale(value: unknown): value is Locale {
  return LOCALES.some((locale) => locale === value);
}

export function parseLocale(value: unknown): Locale {
  return isLocale(value) ? value : DEFAULT_LOCALE;
}
