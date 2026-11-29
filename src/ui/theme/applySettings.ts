import type { Settings, SettingsStore } from '../../core/settings';

const DARK = '(prefers-color-scheme: dark)';
const CONTRAST = '(prefers-contrast: more)';
const REDUCED = '(prefers-reduced-motion: reduce)';

type Matches = (query: string) => boolean;

export function resolveTheme(theme: Settings['theme'], matches: Matches) {
  if (theme !== 'system') return theme;
  if (matches(CONTRAST)) return 'highContrast';
  return matches(DARK) ? 'dark' : 'light';
}

/** Vuelca los ajustes visuales en la raíz del documento, donde los leen los tokens CSS. */
export function applySettings(settings: Readonly<Settings>, root: HTMLElement, matches: Matches) {
  root.dataset.theme = resolveTheme(settings.theme, matches);
  root.dataset.font = settings.font;
  root.dataset.motion = settings.motion === 'reduced' || matches(REDUCED) ? 'reduced' : 'full';
  root.style.setProperty('--text-scale', String(settings.textScale));
}

/** Mantiene la apariencia al día con los ajustes y con las preferencias del sistema. */
export function watchAppearance(store: SettingsStore) {
  const apply = () =>
    applySettings(store.get(), document.documentElement, (query) => window.matchMedia(query).matches);
  store.subscribe(apply);
  for (const query of [DARK, CONTRAST, REDUCED]) window.matchMedia(query).addEventListener('change', apply);
  apply();
}
