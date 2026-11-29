import { describe, expect, it, vi } from 'vitest';
import type { SessionResult } from '../lessons';
import { applyPlay, cleanAlias, MAX_ALIAS, newProfile, parseProfile, type Profile } from './model';
import type { ProfileRepository } from './repository';
import { summarizeKeys } from './stats';
import { createProfileStore } from './store';

const NOW = new Date('2026-01-02T03:04:05.000Z');

function result(patch: Partial<SessionResult> = {}): SessionResult {
  const keys = { f: { hits: 10, misses: 0, totalMs: 1000 } };
  return { lessonId: 'home-01-fj', hits: 10, misses: 0, accuracy: 1, cpm: 60, keys, ...patch };
}

/** Guarda copias, como IndexedDB. */
function memoryRepository() {
  const saved = new Map<string, unknown>();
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
      };
    },
    save: (profile) => run(() => saved.set(profile.id, structuredClone(profile))),
    setActive: (id) => run(() => (meta.activeId = id)),
    remove: (id) => run(() => saved.delete(id)),
    clear: () => run(() => saved.clear()),
  };
  return { repository, saved, meta };
}

async function open(memory = memoryRepository()) {
  let time = NOW.getTime();
  const store = createProfileStore(memory.repository, { now: () => new Date((time += 1000)) });
  await store.init();
  return { store, ...memory };
}

describe('modelo', () => {
  it('limpia el nombre', () => {
    expect(cleanAlias('  Ana   Lu ')).toBe('Ana Lu');
    expect([...cleanAlias('ñ'.repeat(50))]).toHaveLength(MAX_ALIAS);
  });

  it('jugar suma estrellas y teclas, pero no completa la lección', () => {
    const start = newProfile({ alias: '', avatarId: 'cat' }, NOW);
    const game = applyPlay(start, result(), 'game', NOW).profile;
    expect(game.progress).toEqual({});
    expect(game.rewards.stars).toBe(3);
    const { profile } = applyPlay(game, result(), 'lesson', NOW);
    expect(profile.progress['home-01-fj']?.completed).toBe(true);
    expect(profile.keyStats).toEqual({ f: { hits: 20, misses: 0, totalMs: 2000 } });
  });

  it('un perfil se lee igual que se guardó', () => {
    const start = newProfile({ alias: 'Lu', avatarId: 'fox' }, NOW);
    const { profile } = applyPlay(start, result(), 'lesson', NOW);
    expect(parseProfile(JSON.parse(JSON.stringify(profile)))).toEqual(profile);
  });

  it('repara lo dañado y descarta lo que no entiende', () => {
    const broken = {
      schemaVersion: 1,
      id: 'x',
      avatarId: 'dragón',
      rewards: { stars: -3, collectibles: ['nada'] },
    };
    expect(parseProfile(broken)).toMatchObject({
      alias: '',
      avatarId: 'teclo',
      progress: {},
      rewards: { stars: 0, collectibles: [] },
    });
    expect(parseProfile({ schemaVersion: 2, id: 'x' })).toBeNull();
    expect(parseProfile(null)).toBeNull();
  });
});

describe('perfiles', () => {
  it('el progreso y el perfil elegido siguen al volver a abrir', async () => {
    const memory = memoryRepository();
    const { store } = await open(memory);
    const ana = store.create({ alias: 'Ana', avatarId: 'owl' });
    store.create({ alias: 'Leo', avatarId: 'frog' });
    store.record(result(), 'lesson');
    store.select(ana.id);
    await store.reload();

    const { store: again } = await open(memory);
    expect(again.get().profiles.map(({ alias }) => alias)).toEqual(['Ana', 'Leo']);
    expect(again.get().active?.alias).toBe('Ana');
    expect(again.progress()).toEqual({});
    again.select(again.get().profiles[1]?.id ?? '');
    expect(again.progress()['home-01-fj']?.completed).toBe(true);
  });

  it('sin perfil, el primer resultado crea uno y se le puede poner nombre', async () => {
    const { store } = await open();
    expect(store.get().active).toBeNull();
    expect(store.record(result(), 'lesson')).toEqual({ stars: 3, collectibles: ['sun', 'flower'] });
    const id = store.get().active?.id ?? '';
    store.edit(id, { alias: ' Lu ', avatarId: 'panda' });
    expect(store.get().active).toMatchObject({ id, alias: 'Lu', avatarId: 'panda', rewards: { stars: 3 } });
  });

  it('si no se puede guardar, sigue en memoria y avisa', async () => {
    const memory = memoryRepository();
    memory.meta.failing = true;
    const { store } = await open(memory);
    const fn = vi.fn();
    store.subscribe(fn);
    store.record(result(), 'lesson');
    expect(store.progress()['home-01-fj']?.completed).toBe(true);
    expect(store.get().persistent).toBe(false);
    expect(await store.clear()).toBe(false);
    expect(store.get().profiles).toHaveLength(1);
    memory.meta.failing = false;
    store.record(result(), 'lesson');
    await store.reload();
    expect(store.get().persistent).toBe(true);
    expect(store.get().active?.rewards.stars).toBe(6);
  });

  it('borra uno o todos', async () => {
    const { store, saved } = await open();
    const ana = store.create({ alias: 'Ana', avatarId: 'owl' });
    store.create({ alias: 'Leo', avatarId: 'frog' });
    expect(await store.remove(ana.id)).toBe(true);
    expect(store.get().profiles.map(({ alias }) => alias)).toEqual(['Leo']);
    expect(await store.clear()).toBe(true);
    expect(saved.size).toBe(0);
    expect(store.get().active).toBeNull();
  });

  it('otra pestaña: se relee, sin pisar lo que aún se está guardando', async () => {
    const memory = memoryRepository();
    const { store } = await open(memory);
    const { store: other } = await open(memory);
    store.record(result(), 'lesson');
    await store.reload();
    await other.reload();
    expect(other.get().active?.rewards.stars).toBe(3);
    const reloading = other.reload();
    other.record(result(), 'lesson');
    await reloading;
    expect(other.get().active?.rewards.stars).toBe(6);
  });

  it('exporta los perfiles', async () => {
    const { store } = await open();
    store.create({ alias: 'Ana', avatarId: 'owl' });
    expect(JSON.parse(store.exportJson())).toMatchObject({ app: 'TecloLand', profiles: [{ alias: 'Ana' }] });
  });
});

it('resume las teclas con suficientes pulsaciones', () => {
  const stat = (hits: number, misses: number) => ({ hits, misses, totalMs: 0 });
  const keyStats: Profile['keyStats'] = { f: stat(20, 0), j: stat(8, 4), d: stat(8, 8), k: stat(2, 1) };
  expect(summarizeKeys(keyStats)).toEqual({ known: ['f'], practice: ['d', 'j'] });
});
