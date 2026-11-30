import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { createNarrator, GAP_MS } from './narrator';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

function setup() {
  const said: string[] = [];
  return { said, narrator: createNarrator((text) => said.push(text), Date.now) };
}

it('el primero se dice ya; de los siguientes, solo el último y a su hora', () => {
  const { said, narrator } = setup();
  for (const text of ['5', '10', '15']) narrator.tell(() => text);
  expect(said).toEqual(['5']);
  vi.advanceTimersByTime(GAP_MS);
  expect(said).toEqual(['5', '15']);
});

it('el final no espera y deja fuera lo pendiente', () => {
  const { said, narrator } = setup();
  narrator.tell(() => '5');
  narrator.tell(() => '10');
  narrator.tell(() => 'fin', true);
  vi.advanceTimersByTime(GAP_MS * 2);
  expect(said).toEqual(['5', 'fin']);
});

it('el texto se lee al decirlo', () => {
  const { said, narrator } = setup();
  let text = 'castellano';
  narrator.tell(() => '5');
  narrator.tell(() => text);
  text = 'galego';
  vi.advanceTimersByTime(GAP_MS);
  expect(said.at(-1)).toBe('galego');
});

it('al cerrar calla', () => {
  const { said, narrator } = setup();
  narrator.tell(() => '5');
  narrator.tell(() => '10');
  narrator.destroy();
  vi.advanceTimersByTime(GAP_MS);
  expect(said).toEqual(['5']);
});
