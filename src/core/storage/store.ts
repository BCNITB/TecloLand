import type { Unsubscribe } from '../input/types';
import type { ProgressMap, SessionResult } from '../lessons';
import type { RewardGain } from '../rewards/rewards';
import {
  applyPlay,
  AVATARS,
  cleanAlias,
  newProfile,
  type PlaySource,
  type Profile,
  type ProfileLook,
} from './model';
import type { ProfileRepository } from './repository';

export interface ProfilesState {
  readonly profiles: readonly Profile[];
  readonly active: Profile | null;
  /** Falso si el navegador no deja guardar: los datos duran solo esta visita. */
  readonly persistent: boolean;
}

export interface ProfileStore {
  init(): Promise<void>;
  get(): ProfilesState;
  progress(): ProgressMap;
  /** El perfil nuevo pasa a ser el activo. */
  create(look: ProfileLook): Profile;
  edit(id: string, look: ProfileLook): void;
  select(id: string): void;
  /** Sin perfil, crea uno sin nombre: nadie pierde lo que ha hecho. */
  record(result: SessionResult, source: PlaySource): RewardGain;
  /** Falso si no se pudo borrar lo guardado; entonces no cambia nada. */
  remove(id: string): Promise<boolean>;
  clear(): Promise<boolean>;
  /** Vuelve a leer lo guardado (otra pestaña lo ha cambiado). */
  reload(): Promise<void>;
  /** Copia legible para la persona adulta. */
  exportJson(): string;
  subscribe(fn: (state: ProfilesState) => void): Unsubscribe;
}

interface Options {
  now?: () => Date;
  /** Se llama tras cada cambio guardado. */
  onsaved?: () => void;
}

const byAge = (a: Profile, b: Profile) => a.createdAt.localeCompare(b.createdAt) || a.id.localeCompare(b.id);

export function createProfileStore(repository: ProfileRepository, options: Options = {}): ProfileStore {
  const { now = () => new Date(), onsaved } = options;
  const listeners = new Set<(state: ProfilesState) => void>();
  let profiles: readonly Profile[] = [];
  let activeId: string | null = null;
  let persistent = true;
  let pendingWrites = 0;
  let queue: Promise<unknown> = Promise.resolve();

  function state(): ProfilesState {
    // Sin elegir (o borrado), el más antiguo.
    const active = profiles.find(({ id }) => id === activeId) ?? profiles[0] ?? null;
    return { profiles, active, persistent };
  }

  function notify() {
    const current = state();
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

  function put(profile: Profile) {
    profiles = [...profiles.filter(({ id }) => id !== profile.id), profile].sort(byAge);
    void write(() => repository.save(profile));
  }

  function activate(id: string) {
    activeId = id;
    void write(() => repository.setActive(id));
  }

  function create(look: ProfileLook): Profile {
    const profile = newProfile(look, now());
    put(profile);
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
        profiles = [...stored.profiles, ...fresh].sort(byAge);
        activeId ??= stored.activeId;
        notify();
      });
    },
    get: state,
    progress: () => state().active?.progress ?? {},
    create,
    edit(id, look) {
      const profile = profiles.find((item) => item.id === id);
      if (!profile) return;
      put({ ...profile, alias: cleanAlias(look.alias), avatarId: look.avatarId });
      notify();
    },
    select(id) {
      if (!profiles.some((profile) => profile.id === id)) return;
      activate(id);
      notify();
    },
    record(result, source) {
      const before = state().active ?? create({ alias: '', avatarId: AVATARS[0] });
      const { profile, gain } = applyPlay(before, result, source, now());
      put(profile);
      notify();
      return gain;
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
        profiles = [...stored.profiles].sort(byAge);
        notify(); // cada pestaña conserva a quién ha elegido
      });
    },
    exportJson: () =>
      JSON.stringify({ app: 'TecloLand', exportedAt: now().toISOString(), profiles }, null, 2),
    subscribe(fn) {
      listeners.add(fn);
      return () => {
        listeners.delete(fn);
      };
    },
  };
}
