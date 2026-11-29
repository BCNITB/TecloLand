import type { SessionResult } from '../lessons';
import { parseSettings, type Settings } from '../settings/model';
import { createSettingsStore } from '../settings/store';
import { parseProfile } from './model';
import type { ProfileRepository } from './repository';
import { createProfileStore } from './store';

// Solo para las pruebas.

export const NOW = new Date('2026-01-02T03:04:05.000Z');

export function result(patch: Partial<SessionResult> = {}): SessionResult {
  const keys = { f: { hits: 10, misses: 0, totalMs: 1000 } };
  return { lessonId: 'home-01-fj', hits: 10, misses: 0, accuracy: 1, cpm: 60, keys, ...patch };
}

/** Guarda copias, como IndexedDB. */
export function memoryRepository() {
  const saved = new Map<string, unknown>();
  const settings = new Map<string, Settings>();
  const meta = { activeId: null as string | null, failing: false };
  const run = async (work: () => void) => {
    await Promise.resolve();
    if (meta.failing) throw new Error('sin sitio');
    work();
  };
  const repository: ProfileRepository = {
    async load() {
      await run(() => undefined);
      return {
        profiles: [...saved.values()].map(parseProfile).filter((profile) => profile !== null),
        activeId: meta.activeId,
        settings: Object.fromEntries([...settings].map(([id, value]) => [id, parseSettings(value)])),
      };
    },
    save: (profile, own) =>
      run(() => {
        saved.set(profile.id, structuredClone(profile));
        if (own) settings.set(profile.id, own);
      }),
    saveSettings: (id, own) => run(() => settings.set(id, own)),
    setActive: (id) => run(() => (meta.activeId = id)),
    remove: (id) =>
      run(() => {
        saved.delete(id);
        settings.delete(id);
      }),
    clear: () =>
      run(() => {
        saved.clear();
        settings.clear();
      }),
  };
  return { repository, saved, settings, meta };
}

export async function open(memory = memoryRepository(), inUse = createSettingsStore(null)) {
  let time = NOW.getTime();
  const store = createProfileStore(memory.repository, {
    now: () => new Date((time += 1000)),
    settings: inUse,
  });
  await store.init();
  return { store, inUse, ...memory };
}
