import { expect, it, vi } from 'vitest';
import { createSoundService } from './sound';

function fakeContext() {
  const param = { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() };
  const start = vi.fn();
  const node = { frequency: param, gain: param, connect: () => node, start, stop: vi.fn() };
  const context = { state: 'running', currentTime: 0, createOscillator: () => node, createGain: () => node };
  return { context: context as unknown as AudioContext, start };
}

it('suena cada nota y reutiliza el contexto', () => {
  const { context, start } = fakeContext();
  const createContext = vi.fn(() => context);
  const sound = createSoundService({ isOn: () => true, createContext });
  sound.play('pop');
  sound.play('done');
  expect(start).toHaveBeenCalledTimes(4);
  expect(createContext).toHaveBeenCalledOnce();
});

it('con los sonidos apagados no abre el audio', () => {
  const createContext = vi.fn(() => fakeContext().context);
  createSoundService({ isOn: () => false, createContext }).play('pop');
  expect(createContext).not.toHaveBeenCalled();
});

it('sin audio disponible no falla', () => {
  const sound = createSoundService({
    isOn: () => true,
    createContext: () => {
      throw new Error('sin audio');
    },
  });
  expect(() => sound.play('pop')).not.toThrow();
});
