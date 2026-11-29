import { parseProfile, type Profile } from './model';

export interface StoredProfiles {
  profiles: readonly Profile[];
  activeId: string | null;
}

export interface ProfileRepository {
  load(): Promise<StoredProfiles>;
  save(profile: Profile): Promise<void>;
  setActive(id: string): Promise<void>;
  remove(id: string): Promise<void>;
  clear(): Promise<void>;
}

export const DB_NAME = 'tecloland';
const DB_VERSION = 1;
const PROFILES = 'profiles';
const META = 'meta';
const ACTIVE = 'activeProfile';

type GetStore = (name: string) => IDBObjectStore;

function openDb(factory: IDBFactory): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = factory.open(DB_NAME, DB_VERSION);
    request.onupgradeneeded = () => {
      request.result.createObjectStore(PROFILES, { keyPath: 'id' });
      request.result.createObjectStore(META);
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
        const tx = db.transaction([PROFILES, META], mode);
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
        return () => ({
          profiles: all.result.map(parseProfile).filter((profile) => profile !== null),
          activeId: typeof active.result === 'string' ? active.result : null,
        });
      }),
    save: (profile) => write((store) => store(PROFILES).put(profile)),
    setActive: (id) => write((store) => store(META).put(id, ACTIVE)),
    remove: (id) => write((store) => store(PROFILES).delete(id)),
    clear: () =>
      write((store) => {
        store(PROFILES).clear();
        store(META).clear();
      }),
  };
}
