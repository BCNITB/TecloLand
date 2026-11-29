import { createSubscriber } from 'svelte/reactivity';
import ca from './ca.json' with { type: 'json' };
import es from './es.json' with { type: 'json' };
import eu from './eu.json' with { type: 'json' };
import { format, type Vars } from './format';
import gl from './gl.json' with { type: 'json' };
import { DEFAULT_LOCALE, type Locale } from './locale';

export * from './locale';

export type MessageKey = keyof typeof es;
type PluralBase<K> = K extends `${infer Base}.other` ? Base : never;
/** Clave con formas `.one` y `.other`. */
export type PluralKey = PluralBase<MessageKey>;

const MESSAGES: Readonly<Record<Locale, Readonly<Partial<Record<string, string>>>>> = { gl, es, ca, eu };

let current: Locale = DEFAULT_LOCALE;
const listeners = new Set<(locale: Locale) => void>();

export function subscribeLocale(fn: (locale: Locale) => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

// Quien llama a `t` desde una plantilla se vuelve a pintar al cambiar de idioma.
const track = createSubscriber((update) => subscribeLocale(update));

export function getLocale(): Locale {
  track();
  return current;
}

export function setLocale(locale: Locale): void {
  if (locale === current) return;
  current = locale;
  for (const fn of listeners) fn(locale);
}

export function isMessageKey(key: string): key is MessageKey {
  return Object.hasOwn(es, key);
}

function find(locale: Locale, key: string): string {
  return MESSAGES[locale][key] ?? MESSAGES[DEFAULT_LOCALE][key] ?? key;
}

/** Texto de una clave; `{nombre}` se cambia por la variable del mismo nombre. */
export function t(key: MessageKey, vars?: Vars): string {
  return tIn(getLocale(), key, vars);
}

/** Texto en un idioma fijo, sea cual sea el de la interfaz. */
export function tIn(locale: Locale, key: MessageKey, vars?: Vars): string {
  return format(find(locale, key), vars);
}

/** Como `t`, con la forma plural de `count`, que queda en `{count}`. */
export function tn(key: PluralKey, count: number, vars?: Vars): string {
  const locale = getLocale();
  const form = new Intl.PluralRules(locale).select(count);
  const text = MESSAGES[locale][`${key}.${form}`] ?? find(locale, `${key}.other`);
  return format(text, { ...vars, count });
}
