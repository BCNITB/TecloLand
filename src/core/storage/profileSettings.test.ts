import { describe, expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../settings/model';
import { createSettingsStore } from '../settings/store';
import { memoryRepository, open, result } from './testing';

describe('ajustes por perfil', () => {
  it('cada perfil conserva los suyos y se aplican al elegirlo', async () => {
    const memory = memoryRepository();
    const { store, inUse } = await open(memory);
    const ana = store.create({ alias: 'Ana', avatarId: 'owl' }, 'eu');
    inUse.set({ theme: 'highContrast', textScale: 2 });
    const leo = store.create({ alias: 'Leo', avatarId: 'frog' }, 'ca');
    expect(inUse.get()).toEqual({ ...DEFAULT_SETTINGS, locale: 'ca' });
    inUse.set({ soundsOn: false });
    store.select(ana.id);
    expect(inUse.get()).toMatchObject({ locale: 'eu', theme: 'highContrast', soundsOn: true });
    await store.reload();

    const { store: again, inUse: fresh } = await open(memory);
    expect(fresh.get()).toMatchObject({ locale: 'eu', textScale: 2 });
    again.select(leo.id);
    expect(fresh.get()).toEqual({ ...DEFAULT_SETTINGS, locale: 'ca', soundsOn: false });
  });

  it('las pantallas reciben el perfil con sus ajustes ya aplicados', async () => {
    const { store, inUse } = await open();
    const ana = store.create({ alias: 'Ana', avatarId: 'owl' }, 'eu');
    store.create({ alias: 'Leo', avatarId: 'frog' }, 'ca');
    const seen: string[] = [];
    store.subscribe(() => seen.push(inUse.get().locale));
    store.select(ana.id);
    expect(seen).toEqual(['eu']);
  });

  it('el primer perfil hereda lo elegido antes de crearlo', async () => {
    const { store, inUse, settings } = await open();
    inUse.set({ locale: 'ca', theme: 'highContrast' });
    store.record(result(), 'lesson');
    await store.reload();
    expect([...settings.values()]).toEqual([inUse.get()]);
    expect(inUse.get()).toMatchObject({ locale: 'ca', theme: 'highContrast' });
  });

  it('los perfiles antiguos siguen en castellano, con los ajustes que eran comunes', async () => {
    const memory = memoryRepository();
    for (const id of ['a', 'b']) memory.saved.set(id, { schemaVersion: 1, id, createdAt: id });
    const inUse = createSettingsStore(null);
    inUse.set({ theme: 'dark' });
    const { store } = await open(memory, inUse);
    inUse.set({ theme: 'light', locale: 'gl' });
    store.select('b');
    expect(inUse.get()).toMatchObject({ locale: 'es', theme: 'dark' });
    await store.reload();
    expect(memory.settings.get('a')).toMatchObject({ locale: 'gl', theme: 'light' });
  });

  it('el progreso va por idioma; las estrellas, no', async () => {
    const { store, inUse } = await open();
    store.create({ alias: 'Ana', avatarId: 'owl' }, 'es');
    store.record(result(), 'lesson');
    inUse.set({ locale: 'gl' });
    expect(store.progress()).toEqual({});
    expect(store.get().active?.rewards.stars).toBe(3);
    inUse.set({ locale: 'es' });
    expect(store.progress()['home-01-fj']?.completed).toBe(true);
  });

  it('borrar el perfil borra sus ajustes, pero no cambia el idioma', async () => {
    const { store, inUse, settings } = await open();
    const ana = store.create({ alias: 'Ana', avatarId: 'owl' }, 'eu');
    inUse.set({ theme: 'dark' });
    await store.remove(ana.id);
    expect(settings.size).toBe(0);
    expect(inUse.get()).toEqual({ ...DEFAULT_SETTINGS, locale: 'eu' });
  });

  it('otra pestaña con el mismo perfil recibe el cambio', async () => {
    const memory = memoryRepository();
    const { store, inUse } = await open(memory);
    store.create({ alias: 'Ana', avatarId: 'owl' }, 'eu');
    await store.reload();
    const { store: other, inUse: theirs } = await open(memory);
    inUse.set({ theme: 'dark' });
    await store.reload();
    await other.reload();
    expect(theirs.get().theme).toBe('dark');
  });
});
