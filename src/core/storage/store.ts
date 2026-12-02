import type { Locale } from '../../i18n/locale';
import type { Unsubscribe } from '../input/types';
import type { ProgressMap, SessionResult } from '../lessons';
import type { CreatureId } from '../rewards/creatures';
import type { RewardGain } from '../rewards/rewards';
import type { SpeedMetrics } from '../speedTest';
import {
  applyPlay,
  AVATARS,
  cleanAlias,
  newProfile,
  type PlaySource,
  type Profile,
  type ProfileLook,
} from './model';
import type { Settings } from '../settings/model';
import { createSettingsStore, type SettingsStore } from '../settings/store';
import { createProfileSettings } from './profileSettings';
import { betterSpeed } from './speedBests';
import type { ProfileRepository, StoredProfiles } from './repository';

export interface ProfilesState {
  readonly profiles: readonly Profile[];
  readonly active: Profile | null;
  /** Falso si el navegador no deja guardar: los datos duran solo esta visita. */
  readonly persistent: boolean;
}

export interface ProfileStore {
  init(): Promise<void>;
  get(): ProfilesState;
  /** Del perfil activo y en su idioma. */
  progress(): ProgressMap;
  /** Si el perfil activo tiene abiertas todas las lecciones. */
  unlockedAll(): boolean;
  /** El perfil nuevo pasa a ser el activo. */
  create(look: ProfileLook, locale?: Locale): Profile;
  edit(id: string, look: ProfileLook): void;
  setUnlockedAll(id: string, unlockedAll: boolean): void;
  select(id: string): void;
  /** Sin perfil, crea uno sin nombre: nadie pierde lo que ha hecho. */
  record(result: SessionResult, source: PlaySource, made?: readonly CreatureId[]): RewardGain;
  /** Guarda la prueba de velocidad si es la mejor del idioma (sin estrellas); `true` si lo es. */
  recordSpeed(result: SpeedMetrics, locale: Locale): boolean;
  /** Falso si no se pudo borrar lo guardado; entonces no cambia nada. */
  remove(id: string): Promise<boolean>;
  clear(): Promise<boolean>;
  /** Vuelve a leer lo guardado (otra pestaña lo ha cambiado). */
  reload(): Promise<void>;
  /** Cuando lo pedido hasta ahora ya está guardado, o se sabe que no se puede. */
  saved(): Promise<void>;
  /** Copia legible para la persona adulta. */
  exportJson(): string;
  subscribe(fn: (state: ProfilesState) => void): Unsubscribe;
}

interface Options {
  now?: () => Date;
  /** Se llama tras cada cambio guardado. */
  onsaved?: () => void;
  /** Ajustes en uso: siguen al perfil activo. */
  settings?: SettingsStore;
}

const byAge = (a: Profile, b: Profile) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);

export function createProfileStore(repository: ProfileRepository, options: Options = {}): ProfileStore {
  const { now = () => new Date(), onsaved, settings = createSettingsStore(null) } = options;
  const listeners = new Set<(state: ProfilesState) => void>();
  let profiles: readonly Profile[] = [];
  let activeId: string | null = null;
  let persistent = true;
  let pendingWrites = 0;
  let queue: Promise<unknown> = Promise.resolve();
  const own = createProfileSettings(settings, (...own) => void write(() => repository.saveSettings(...own)));

  function state(): ProfilesState {
    // Sin elegir (o borrado), el más antiguo.
    const active = profiles.find(({ id }) => id === activeId) ?? profiles[0] ?? null;
    return { profiles, active, persistent };
  }

  /** Primero los ajustes: las pantallas se pintan ya con ellos. */
  function notify() {
    const current = state();
    own.activate(current.active?.id ?? null);
    for (const fn of listeners) fn(current);
  }

  /** Una operación detrás de otra; la pantalla no espera a que se guarde. */
  function enqueue(work: () => Promise<void>): Promise<boolean> {
    const done = queue.then(work).then(
      () => true,
      () => false,
    );
    queue = done.then((ok) => {
      if (persistent === ok) return;
      persistent = ok;
      notify();
    });
    return done;
  }

  function write(work: () => Promise<void>): Promise<boolean> {
    pendingWrites += 1;
    return enqueue(async () => {
      try {
        await work();
      } finally {
        pendingWrites -= 1;
      }
      onsaved?.();
    });
  }

  function put(profile: Profile, initial?: Settings) {
    profiles = [...profiles.filter(({ id }) => id !== profile.id), profile].sort(byAge);
    void write(() => repository.save(profile, initial));
  }

  function read(stored: StoredProfiles, fresh: readonly Profile[] = []) {
    profiles = [...stored.profiles, ...fresh].sort(byAge);
    own.read(stored);
  }

  function activate(id: string) {
    activeId = id;
    void write(() => repository.setActive(id));
  }

  function create(look: ProfileLook, locale = settings.get().locale): Profile {
    const profile = newProfile(look, now());
    put(profile, own.create(profile.id, locale));
    activate(profile.id);
    notify();
    return profile;
  }

  async function wipe(keep: (profile: Profile) => boolean, work: () => Promise<void>): Promise<boolean> {
    if (!(await write(work))) return false;
    profiles = profiles.filter(keep);
    notify();
    return true;
  }

  return {
    async init() {
      await enqueue(async () => {
        const stored = await repository.load();
        // Si tardó, puede haber ya algo nuevo en memoria: no se pierde.
        const fresh = profiles.filter(({ id }) => !stored.profiles.some((profile) => profile.id === id));
        read(stored, fresh);
        activeId ??= stored.activeId;
        notify();
      });
    },
    get: state,
    progress: () => state().active?.progress[settings.get().locale] ?? {},
    unlockedAll: () => state().active?.unlockedAll ?? false,
    create,
    edit(id, look) {
      const profile = profiles.find((item) => item.id === id);
      if (!profile) return;
      put({ ...profile, alias: cleanAlias(look.alias), avatarId: look.avatarId });
      notify();
    },
    setUnlockedAll(id, unlockedAll) {
      const profile = profiles.find((item) => item.id === id);
      if (!profile) return;
      put({ ...profile, unlockedAll });
      notify();
    },
    select(id) {
      if (!profiles.some((profile) => profile.id === id)) return;
      activate(id);
      notify();
    },
    record(result, source, made) {
      const before = state().active ?? create({ alias: '', avatarId: AVATARS[0] });
      const { profile, gain } = applyPlay(before, result, source, now(), settings.get().locale, made);
      put(profile);
      notify();
      return gain;
    },
    recordSpeed(result, locale) {
      const before = state().active ?? create({ alias: '', avatarId: AVATARS[0] });
      const best = betterSpeed(before.speedBests[locale], result, now());
      if (!best) return false;
      put({ ...before, speedBests: { ...before.speedBests, [locale]: best } });
      notify();
      return true;
    },
    remove: (id) =>
      wipe(
        (profile) => profile.id !== id,
        () => repository.remove(id),
      ),
    clear: () =>
      wipe(
        () => false,
        () => repository.clear(),
      ),
    async reload() {
      await enqueue(async () => {
        const stored = await repository.load();
        // Con algo por guardar, lo de la memoria es más nuevo.
        if (pendingWrites > 0) return;
        read(stored);
        notify(); // cada pestaña conserva a quién ha elegido
      });
    },
    async saved() {
      await queue;
    },
    exportJson: () => {
      const all = profiles.map((profile) => ({ ...profile, settings: own.of(profile.id) }));
      return JSON.stringify({ app: 'TecloLand', exportedAt: now().toISOString(), profiles: all }, null, 2);
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}
