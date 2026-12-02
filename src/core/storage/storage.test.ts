import { describe, expect, it, vi } from 'vitest';
import { applyPlay, cleanAlias, MAX_ALIAS, newProfile, parseProfile, type Profile } from './model';
import { summarizeKeys } from './stats';
import { memoryRepository, NOW, open, result } from './testing';

describe('modelo', () => {
  it('limpia el nombre', () => {
    expect(cleanAlias('  Ana   Lu ')).toBe('Ana Lu');
    expect([...cleanAlias('ñ'.repeat(50))]).toHaveLength(MAX_ALIAS);
  });

  it('jugar suma estrellas y teclas, pero no completa la lección', () => {
    const start = newProfile({ alias: '', avatarId: 'cat' }, NOW);
    const game = applyPlay(start, result(), 'balloons', NOW, 'es').profile;
    expect(game.progress).toEqual({});
    expect(game.rewards.stars).toBe(3);
    expect(game.rewards.games).toEqual({ balloons: { plays: 1, best: 3 } });
    const { profile } = applyPlay(game, result(), 'lesson', NOW, 'es');
    expect(profile.progress.es?.['home-01-fj']?.completed).toBe(true);
    expect(profile.keyStats).toEqual({ f: { hits: 20, misses: 0, totalMs: 2000 } });
  });

  it('un perfil se lee igual que se guardó', () => {
    const start = newProfile({ alias: 'Lu', avatarId: 'fox' }, NOW);
    const { profile } = applyPlay(start, result(), 'magicWords', NOW, 'es', ['cat']);
    expect(parseProfile(JSON.parse(JSON.stringify(profile)))).toEqual(profile);
  });

  it('repara lo dañado y descarta lo que no entiende', () => {
    const broken = {
      schemaVersion: 1,
      id: 'x',
      avatarId: 'dragón',
      rewards: {
        stars: -3,
        collectibles: ['nada'],
        creatures: ['nada', 'fox'],
        games: { race: { plays: -2, best: 2 }, catch: { best: 9 }, otro: 1 },
      },
    };
    expect(parseProfile(broken)).toMatchObject({
      alias: '',
      avatarId: 'teclo',
      progress: {},
      unlockedAll: false,
      rewards: { stars: 0, collectibles: [], creatures: ['fox'], games: { race: { plays: 1, best: 2 } } },
    });
    expect(parseProfile({ schemaVersion: 3, id: 'x' })).toBeNull();
    expect(parseProfile(null)).toBeNull();
  });
});

it('el progreso de la versión 1 pasa a castellano', () => {
  const best = { completed: true, bestAccuracy: 1, bestCpm: 60, attempts: 2, lastPlayedAt: 'ayer' };
  const old = { schemaVersion: 1, id: 'x', progress: { 'home-01-fj': best } };
  expect(parseProfile(old)).toMatchObject({ schemaVersion: 2, progress: { es: { 'home-01-fj': best } } });
});

describe('perfiles', () => {
  it('`saved` espera a que esté guardado, y termina también si no se puede', async () => {
    const memory = memoryRepository();
    const { store } = await open(memory);
    store.create({ alias: 'Ana', avatarId: 'owl' });
    expect(memory.saved.size).toBe(0);
    await store.saved();
    const stored = await memory.repository.load();
    expect(stored.profiles).toHaveLength(1);
    expect(stored.activeId).toBe(store.get().active?.id);
    memory.meta.failing = true;
    store.create({ alias: 'Leo', avatarId: 'frog' });
    await store.saved();
    expect(store.get().persistent).toBe(false);
  });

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

  it('abrir todas las lecciones es de cada perfil, vale en todos los idiomas y no da nada', async () => {
    const memory = memoryRepository();
    const { store } = await open(memory);
    expect(store.unlockedAll()).toBe(false);
    const ana = store.create({ alias: 'Ana', avatarId: 'owl' });
    store.setUnlockedAll(ana.id, true);
    expect(store.get().active).toEqual({ ...ana, unlockedAll: true });
    store.record(result(), 'lesson');
    store.create({ alias: 'Leo', avatarId: 'frog' }, 'gl');
    expect(store.unlockedAll()).toBe(false);
    store.select(ana.id);
    await store.saved();

    const { store: again } = await open(memory);
    expect(again.unlockedAll()).toBe(true);
    again.setUnlockedAll(ana.id, false);
    expect(again.unlockedAll()).toBe(false);
    expect(again.progress()['home-01-fj']?.completed).toBe(true);
  });

  it('la mejor marca de velocidad va por idioma y solo cuenta con acierto ≥ 80 %', async () => {
    const memory = memoryRepository();
    const { store } = await open(memory);
    const run = (netWpm: number, accuracyPercent: number) => ({
      netWpm,
      accuracyPercent,
      errors: 0,
      errorPercent: 100 - accuracyPercent,
      wpm: netWpm,
      cpm: netWpm * 5,
      elapsedMs: 60_000,
    });
    expect(store.recordSpeed(run(20, 70), 'es')).toBe(false);
    expect(store.recordSpeed({ ...run(40, 100), elapsedMs: 3000 }, 'es')).toBe(false);
    expect(store.get().active?.speedBests).toEqual({});
    expect(store.recordSpeed(run(12, 90), 'es')).toBe(true);
    expect(store.recordSpeed(run(10, 100), 'es')).toBe(false);
    expect(store.recordSpeed(run(8, 85), 'gl')).toBe(true);
    expect(store.get().active?.rewards.stars).toBe(0);
    await store.saved();

    const { store: again } = await open(memory);
    expect(again.get().active?.speedBests).toMatchObject({
      es: { netWpm: 12, accuracy: 90 },
      gl: { netWpm: 8, accuracy: 85 },
    });
    expect(
      parseProfile({ schemaVersion: 2, id: 'x', speedBests: { es: { netWpm: 'a' }, xx: {} } }),
    ).toMatchObject({
      speedBests: {},
    });
  });

  it('sin perfil, el primer resultado crea uno y se le puede poner nombre', async () => {
    const { store } = await open();
    expect(store.get().active).toBeNull();
    expect(store.record(result(), 'lesson')).toEqual({
      stars: 3,
      collectibles: ['sun', 'flower'],
      creatures: [],
    });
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
    expect(JSON.parse(store.exportJson())).toMatchObject({
      app: 'TecloLand',
      profiles: [{ alias: 'Ana', settings: { schemaVersion: 3, locale: 'es' } }],
    });
  });
});

it('resume las teclas con suficientes pulsaciones', () => {
  const stat = (hits: number, misses: number) => ({ hits, misses, totalMs: 0 });
  const keyStats: Profile['keyStats'] = { f: stat(20, 0), j: stat(8, 4), d: stat(8, 8), k: stat(2, 1) };
  expect(summarizeKeys(keyStats)).toEqual({ known: ['f'], practice: ['d', 'j'] });
});
