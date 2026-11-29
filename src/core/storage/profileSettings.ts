import type { Locale } from '../../i18n/locale';
import { DEFAULT_SETTINGS, type Settings } from '../settings/model';
import type { SettingsStore } from '../settings/store';
import type { StoredProfiles } from './repository';

/** Une los ajustes en uso con los del perfil activo: se aplican al elegirlo y se guardan al cambiarlos. */
export function createProfileSettings(store: SettingsStore, save: (id: string, settings: Settings) => void) {
  const saved = new Map<string, Settings>();
  let activeId: string | null = null;

  store.subscribe((next) => {
    if (activeId === null || saved.get(activeId) === next) return;
    saved.set(activeId, next);
    save(activeId, next);
  });

  return {
    of: (id: string): Settings => saved.get(id) ?? DEFAULT_SETTINGS,

    /** El primer perfil hereda lo elegido antes de crearlo; los demás empiezan de cero. */
    create(id: string, locale: Locale): Settings {
      const base = activeId === null ? store.get() : DEFAULT_SETTINGS;
      const settings = { ...base, locale };
      saved.set(id, settings);
      return settings;
    },

    read({ profiles, settings }: Pick<StoredProfiles, 'profiles' | 'settings'>) {
      const common = store.get();
      for (const { id } of profiles) {
        const own = settings[id];
        if (own) {
          saved.set(id, own);
        } else if (!saved.has(id)) {
          // Perfil de antes de B2: los ajustes eran comunes y la app, solo en castellano.
          const legacy: Settings = { ...common, locale: 'es' };
          saved.set(id, legacy);
          save(id, legacy);
        }
      }
    },

    activate(id: string | null) {
      const before = activeId;
      activeId = id;
      if (id === null) {
        // Borrado el último perfil, no queda rastro de sus ajustes.
        if (before !== null) store.reset();
        return;
      }
      const next = saved.get(id);
      if (next && JSON.stringify(next) !== JSON.stringify(store.get())) store.replace(next);
    },
  };
}
