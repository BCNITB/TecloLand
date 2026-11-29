import { createSettingsStore, type SettingsStorage } from './store';

export * from './model';
export type { SettingsStore } from './store';

// El mero acceso a localStorage puede lanzar si el navegador lo bloquea.
function browserStorage(): SettingsStorage | null {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
}

export const settings = createSettingsStore(browserStorage());
