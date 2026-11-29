import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, parseSettings } from './model';
import { createSettingsStore, SETTINGS_KEY } from './store';

function memoryStorage(initial?: string) {
  const data = new Map<string, string>();
  if (initial !== undefined) data.set(SETTINGS_KEY, initial);
  return {
    getItem: (key: string) => data.get(key) ?? null,
    setItem: (key: string, value: string) => void data.set(key, value),
  };
}

describe('parseSettings', () => {
  it.each([null, undefined, 'x', 3, [], {}])('usa los valores iniciales con %j', (raw) => {
    expect(parseSettings(raw)).toEqual(DEFAULT_SETTINGS);
  });

  it('conserva lo válido y corrige lo inválido', () => {
    const parsed = parseSettings({
      theme: 'dark',
      textScale: 3,
      voiceOn: 'no',
      voiceRate: 9,
      voiceVolume: NaN,
    });
    expect(parsed).toEqual({ ...DEFAULT_SETTINGS, theme: 'dark', voiceRate: 1.5 });
  });
});

describe('createSettingsStore', () => {
  it('guarda y recupera', () => {
    const storage = memoryStorage();
    createSettingsStore(storage).set({ theme: 'highContrast', textScale: 2 });
    expect(createSettingsStore(storage).get()).toMatchObject({ theme: 'highContrast', textScale: 2 });
  });

  it('avisa a los suscriptores hasta que se dan de baja', () => {
    const store = createSettingsStore(memoryStorage());
    const fn = vi.fn();
    const stop = store.subscribe(fn);
    store.set({ soundsOn: false });
    stop();
    store.set({ soundsOn: true });
    expect(fn).toHaveBeenCalledOnce();
    expect(fn.mock.calls[0]?.[0]).toMatchObject({ soundsOn: false });
  });

  it('restablece los valores iniciales', () => {
    const store = createSettingsStore(memoryStorage(JSON.stringify({ font: 'openDyslexic' })));
    expect(store.get().font).toBe('openDyslexic');
    store.reset();
    expect(store.get()).toEqual(DEFAULT_SETTINGS);
  });

  it('ignora un dato dañado', () => {
    expect(createSettingsStore(memoryStorage('{roto')).get()).toEqual(DEFAULT_SETTINGS);
  });

  it('sigue en memoria si no se puede leer ni guardar', () => {
    const fail = () => {
      throw new Error('bloqueado');
    };
    for (const storage of [null, { getItem: fail, setItem: fail }]) {
      const store = createSettingsStore(storage);
      store.set({ theme: 'dark' });
      expect(store.get().theme).toBe('dark');
      expect(store.isPersistent()).toBe(false);
    }
  });
});
