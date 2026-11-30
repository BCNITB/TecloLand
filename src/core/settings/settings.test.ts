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

describe('migración', () => {
  it('la versión 1 sigue en castellano y no pierde nada', () => {
    const old = { schemaVersion: 1, theme: 'dark', textScale: 2, voiceRate: 0.7, soundsOn: false };
    expect(parseSettings(old)).toEqual({ ...DEFAULT_SETTINGS, ...old, schemaVersion: 2, locale: 'es' });
  });

  it('una versión desconocida o dañada se valida campo a campo', () => {
    const odd = { schemaVersion: 9, locale: 'eu', font: 'openDyslexic', voice: { id: 'x', source: 'nube' } };
    expect(parseSettings(odd)).toEqual({ ...DEFAULT_SETTINGS, locale: 'eu', font: 'openDyslexic' });
    expect(parseSettings({ schemaVersion: 2, locale: 'fr' }).locale).toBe('es');
  });

  it('conserva la voz elegida', () => {
    const voice = { id: 'urn:moz', source: 'system' };
    expect(parseSettings({ voice }).voice).toEqual(voice);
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

  it('restablecer no cambia el idioma', () => {
    const store = createSettingsStore(memoryStorage());
    store.set({ locale: 'ca', theme: 'dark' });
    store.reset();
    expect(store.get()).toEqual({ ...DEFAULT_SETTINGS, locale: 'ca' });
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
