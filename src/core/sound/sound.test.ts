import { afterEach, expect, it, vi } from 'vitest';
import { createSoundService, type SoundLevels } from './sound';

afterEach(() => void vi.useRealTimers());

/** Los dos primeros volúmenes que se crean son el de efectos y el de música. */
function fakeContext() {
  const start = vi.fn();
  const targets: ReturnType<typeof vi.fn>[] = [];
  const node = () => {
    const setTargetAtTime = vi.fn();
    const param = {
      setValueAtTime: vi.fn(),
      exponentialRampToValueAtTime: vi.fn(),
      cancelScheduledValues: vi.fn(),
      setTargetAtTime,
    };
    const self = { frequency: param, gain: param, connect: (next: unknown) => next, start, stop: vi.fn() };
    return { self, setTargetAtTime };
  };
  const context = {
    state: 'running',
    currentTime: 0,
    destination: {},
    createOscillator: () => node().self,
    createGain: () => {
      const { self, setTargetAtTime } = node();
      targets.push(setTargetAtTime);
      return self;
    },
  };
  return {
    context: context as unknown as AudioContext,
    start,
    effects: () => targets[0]?.mock.lastCall?.[0],
    music: () => targets[1]?.mock.lastCall?.[0],
  };
}

function setup(levels: Partial<SoundLevels> = {}) {
  const fake = fakeContext();
  const createContext = vi.fn(() => fake.context);
  const all = { effectsOn: true, effects: 1, musicOn: true, music: 0.5, ...levels };
  return { ...fake, createContext, sound: createSoundService({ levels: () => all, createContext }) };
}

it('suena cada nota y reutiliza el contexto', () => {
  const { sound, start, createContext } = setup();
  sound.play('pop');
  sound.play('done');
  expect(start).toHaveBeenCalledTimes(4);
  expect(createContext).toHaveBeenCalledOnce();
});

it('con los sonidos apagados o a cero no abre el audio', () => {
  for (const levels of [{ effectsOn: false }, { effects: 0 }]) {
    const { sound, createContext } = setup(levels);
    sound.play('pop');
    expect(createContext).not.toHaveBeenCalled();
  }
});

it('sin audio disponible no falla', () => {
  const { sound, createContext } = setup();
  createContext.mockImplementation(() => {
    throw new Error('sin audio');
  });
  expect(() => {
    sound.play('pop');
    sound.music(true);
    sound.duck(true);
  }).not.toThrow();
});

it('mientras habla la voz baja lo demás, y luego vuelve a su volumen', () => {
  vi.useFakeTimers();
  const { sound, effects, music } = setup({ effects: 0.8 });
  sound.music(true);
  sound.play('pop');
  expect([effects(), music()]).toEqual([0.8, 0.5]);
  sound.duck(true);
  expect(effects()).toBeLessThan(0.4);
  expect(music()).toBeLessThan(0.2);
  sound.duck(false);
  expect([effects(), music()]).toEqual([0.8, 0.5]);
  sound.music(false);
  expect(music()).toBe(0);
});

it('la música sigue sola y se para del todo', () => {
  vi.useFakeTimers();
  const { sound, start, context } = setup();
  sound.music(true);
  const first = start.mock.calls.length;
  expect(first).toBeGreaterThan(0);
  Object.assign(context, { currentTime: 3 });
  vi.advanceTimersByTime(500);
  const more = start.mock.calls.length;
  expect(more).toBeGreaterThan(first);
  sound.music(false);
  Object.assign(context, { currentTime: 9 });
  vi.advanceTimersByTime(5000);
  expect(start).toHaveBeenCalledTimes(more);
});

it('sin música en los ajustes no se abre el audio', () => {
  const { sound, createContext } = setup({ musicOn: false });
  sound.music(true);
  expect(createContext).not.toHaveBeenCalled();
});
