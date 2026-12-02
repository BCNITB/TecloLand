import { DEFAULT_SETTINGS, parseSettings, type Settings, type SettingsPatch } from './model';

export const SETTINGS_KEY = 'tecloland.settings';

export type SettingsStorage = Pick<Storage, 'getItem' | 'setItem'>;
type Listener = (settings: Readonly<Settings>) => void;

export interface SettingsStore {
  get(): Readonly<Settings>;
  set(patch: SettingsPatch): void;
  /** Los de otro perfil, tal cual. */
  replace(next: Settings): void;
  /** Valores iniciales, salvo el idioma (cambiarlo de golpe desorienta) y los avisos ya vistos. */
  reset(): void;
  /** Falso si el navegador no deja guardar: los ajustes duran solo esta visita. */
  isPersistent(): boolean;
  subscribe(fn: Listener): () => void;
}

/** Con `null` (o si el almacenamiento falla) los ajustes viven en memoria. */
export function createSettingsStore(storage: SettingsStorage | null): SettingsStore {
  const listeners = new Set<Listener>();
  let persistent = storage !== null;
  let current = load();

  function load(): Settings {
    let text: string | null = null;
    try {
      text = storage?.getItem(SETTINGS_KEY) ?? null;
    } catch {
      persistent = false;
    }
    try {
      return parseSettings(text === null ? null : JSON.parse(text));
    } catch {
      return parseSettings(null); // dato dañado
    }
  }

  function update(next: Settings) {
    current = next;
    if (storage) {
      try {
        storage.setItem(SETTINGS_KEY, JSON.stringify(current));
        persistent = true;
      } catch {
        persistent = false;
      }
    }
    for (const fn of listeners) fn(current);
  }

  return {
    get: () => current,
    set: (patch) => update(parseSettings({ ...current, ...patch })),
    replace: update,
    reset: () => {
      const { locale, voiceNotices } = current;
      update({ ...DEFAULT_SETTINGS, locale, voiceNotices });
    },
    isPersistent: () => persistent,
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
  };
}
