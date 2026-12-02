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
    expect(parsed).toEqual({ ...DEFAULT_SETTINGS, theme: 'dark', textScale: 2, voiceRate: 1.5 });
  });

  it.each([1, 1.25, 1.5, 2, 1.35])(
    'admite la letra ×%d, también la elegida antes del deslizador',
    (textScale) => {
      expect(parseSettings({ textScale }).textScale).toBe(textScale);
    },
  );

  it.each([
    [0.5, 1],
    [3, 2],
    ['2', 1],
    [NaN, 1],
  ])('ajusta la letra %j a %d', (textScale, expected) => {
    expect(parseSettings({ textScale }).textScale).toBe(expected);
  });
});

describe('migración', () => {
  it('la versión 1 sigue en castellano y no pierde nada', () => {
    const old = { schemaVersion: 1, theme: 'dark', textScale: 2, voiceRate: 0.7, soundsOn: false };
    expect(parseSettings(old)).toEqual({ ...DEFAULT_SETTINGS, ...old, schemaVersion: 3, locale: 'es' });
  });

  it('una versión desconocida o dañada se valida campo a campo', () => {
    const odd = {
      schemaVersion: 9,
      locale: 'eu',
      font: 'openDyslexic',
      voices: { eu: { id: 'x', source: 'nube' } },
    };
    expect(parseSettings(odd)).toEqual({ ...DEFAULT_SETTINGS, locale: 'eu', font: 'openDyslexic' });
    expect(parseSettings({ schemaVersion: 2, locale: 'fr' }).locale).toBe('es');
  });

  it('la voz elegida pasa a ser la del idioma en uso', () => {
    const voice = { id: 'urn:moz', source: 'system' };
    expect(parseSettings({ schemaVersion: 2, locale: 'gl', voice }).voices).toEqual({ gl: voice });
    expect(parseSettings({ schemaVersion: 1, voice }).voices).toEqual({ es: voice });
    expect(parseSettings({ schemaVersion: 2, locale: 'gl', voice: null }).voices).toEqual({});
  });

  it('conserva la voz de cada idioma y los avisos vistos', () => {
    const voices = { gl: { id: 'a', source: 'system' }, ca: { id: 'b', source: 'system' } };
    const raw = { schemaVersion: 3, voices: { ...voices, fr: voices.ca }, voiceNotices: ['eu', 'eu', 'fr'] };
    expect(parseSettings(raw)).toEqual({ ...DEFAULT_SETTINGS, voices, voiceNotices: ['eu'] });
    expect(parseSettings({ voiceNotices: 'eu', voices: 3 })).toEqual(DEFAULT_SETTINGS);
  });
});

describe('createSettingsStore', () => {
  it('guarda y recupera', () => {
    const storage = memoryStorage();
    createSettingsStore(storage).set({ theme: 'highContrast', textScale: 2 });
    expect(createSettingsStore(storage).get()).toMatchObject({ theme: 'highContrast', textScale: 2 });
  });

  it('el aro del globo está puesto salvo que se quite', () => {
    expect(parseSettings({}).targetRing).toBe(true);
    expect(parseSettings({ targetRing: false }).targetRing).toBe(false);
    expect(parseSettings({ targetRing: 'no' }).targetRing).toBe(true);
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

  it('restablecer no cambia el idioma ni repite avisos', () => {
    const store = createSettingsStore(memoryStorage());
    store.set({ locale: 'ca', theme: 'dark', voiceNotices: ['ca'] });
    store.reset();
    expect(store.get()).toEqual({ ...DEFAULT_SETTINGS, locale: 'ca', voiceNotices: ['ca'] });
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
