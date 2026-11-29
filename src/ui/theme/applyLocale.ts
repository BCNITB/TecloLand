import type { SettingsStore } from '../../core/settings';
import { getLocale, setLocale, subscribeLocale } from '../../i18n';

/** La interfaz habla el idioma de los ajustes en uso. */
export function followLocale(store: SettingsStore): () => void {
  setLocale(store.get().locale);
  return store.subscribe(({ locale }) => setLocale(locale));
}

/** El lector de pantalla pronuncia según el `lang` del documento. */
export function watchLocale(root: HTMLElement = document.documentElement): () => void {
  root.lang = getLocale();
  return subscribeLocale((locale) => (root.lang = locale));
}
