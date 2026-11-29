import { parseSettings, type Settings } from '../settings/model';
import { parseProfile, type Profile } from './model';

export interface StoredProfiles {
  profiles: readonly Profile[];
  activeId: string | null;
  /** Por id de perfil; los perfiles antiguos no tienen. */
  settings: Readonly<Record<string, Settings>>;
}

export interface ProfileRepository {
  load(): Promise<StoredProfiles>;
  /** Con `settings`, ambos en la misma transacción. */
  save(profile: Profile, settings?: Settings): Promise<void>;
  saveSettings(id: string, settings: Settings): Promise<void>;
  setActive(id: string): Promise<void>;
  /** Borra también sus ajustes. */
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

export const DB_NAME = 'tecloland';
const DB_VERSION = 2;
const PROFILES = 'profiles';
const META = 'meta';
const SETTINGS = 'settings';
const ACTIVE = 'activeProfile';

type GetStore = (name: string) => IDBObjectStore;

function openDb(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      const db = request.result;
      const has = (name: string) => db.objectStoreNames.contains(name);
      if (!has(PROFILES)) db.createObjectStore(PROFILES, { keyPath: 'id' });
      if (!has(META)) db.createObjectStore(META);
      if (!has(SETTINGS)) db.createObjectStore(SETTINGS); // versión 2
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error('IndexedDB'));
  });
}

/** Se abre y se cierra en cada operación: son pocas y así nunca bloquea a otra pestaña. */
export function createIdbRepository(getFactory: () => IDBFactory): ProfileRepository {
  /** `work` prepara las peticiones y devuelve cómo leer su resultado al terminar. */
  async function run<T>(mode: IDBTransactionMode, work: (store: GetStore) => () => T): Promise<T> {
    const db = await openDb(getFactory());
    try {
      return await new Promise<T>((resolve, reject) => {
        const tx = db.transaction([PROFILES, META, SETTINGS], mode);
        tx.onabort = () => reject(tx.error ?? new Error('IndexedDB'));
        const read = work((name) => tx.objectStore(name));
        tx.oncomplete = () => resolve(read());
      });
    } finally {
      db.close();
    }
  }

  function write(work: (store: GetStore) => void): Promise<void> {
    return run('readwrite', (store) => {
      work(store);
      return () => undefined;
    });
  }

  return {
    load: () =>
      run('readonly', (store) => {
        const all: IDBRequest<unknown[]> = store(PROFILES).getAll();
        const active: IDBRequest<unknown> = store(META).get(ACTIVE);
        const ids = store(SETTINGS).getAllKeys();
        const values: IDBRequest<unknown[]> = store(SETTINGS).getAll();
        return () => ({
          profiles: all.result.map(parseProfile).filter((profile) => profile !== null),
          activeId: typeof active.result === 'string' ? active.result : null,
          settings: Object.fromEntries(
            ids.result.map((id, index) => [String(id), parseSettings(values.result[index])]),
          ),
        });
      }),
    save: (profile, settings) =>
      write((store) => {
        store(PROFILES).put(profile);
        if (settings) store(SETTINGS).put(settings, profile.id);
      }),
    saveSettings: (id, settings) => write((store) => store(SETTINGS).put(settings, id)),
    setActive: (id) => write((store) => store(META).put(id, ACTIVE)),
    remove: (id) =>
      write((store) => {
        store(PROFILES).delete(id);
        store(SETTINGS).delete(id);
      }),
    clear: () =>
      write((store) => {
        store(PROFILES).clear();
        store(META).clear();
        store(SETTINGS).clear();
      }),
  };
}
