import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { KEY_GROUPS } from '../voice/messages';
import { combine } from './deadKeys';
import { createKeyInput, type KeyInput } from './keyInput';
import { ES_LAYOUT, keySequence, matchesLayout } from './layout';
import type { KeyPress } from './types';

/** Secuencia en texto: «ShiftLeft+KeyA». */
const codes = (target: string) =>
  keySequence(ES_LAYOUT, target).map(({ key, modifier }) =>
    modifier ? `${modifier.code}+${key.code}` : key.code,
  );

describe('distribución española', () => {
  it('cada código aparece una vez y cada fila mide 15 teclas', () => {
    expect(new Set(ES_LAYOUT.map((key) => key.code)).size).toBe(ES_LAYOUT.length);
    const widths = [0, 1, 2, 3, 4].map((row) =>
      ES_LAYOUT.filter((key) => key.row === row).reduce((sum, key) => sum + (key.width ?? 1), 0),
    );
    // La 2.ª y la 3.ª dejan sitio a Intro, que ocupa las dos.
    expect(widths).toEqual([15, 14.75, 13.75, 15, 15]);
  });

  it.each([
    ['a', ['KeyA']],
    ['A', ['ShiftRight+KeyA']],
    ['ñ', ['Semicolon']],
    ['Ñ', ['ShiftLeft+Semicolon']],
    ['á', ['Quote', 'KeyA']],
    ['á', ['Quote', 'KeyA']],
    ['Á', ['Quote', 'ShiftRight+KeyA']],
    ['ü', ['ShiftLeft+Quote', 'KeyU']],
    ['@', ['AltRight+Digit2']],
    ['¿', ['ShiftLeft+Equal']],
    ['´', ['Quote', 'Space']],
    ['~', ['AltRight+Digit4', 'Space']],
    [' ', ['Space']],
    ['Enter', ['Enter']],
    ['漢', []],
  ])('%j se escribe con %j', (target, expected) => {
    expect(codes(target)).toEqual(expected);
  });

  it.each([
    ['f', 'left', 'index'],
    ['j', 'right', 'index'],
    ['q', 'left', 'pinky'],
    ['ñ', 'right', 'pinky'],
    ['b', 'left', 'index'],
    ['6', 'right', 'index'],
    [' ', 'right', 'thumb'],
  ])('%j: mano %s, dedo %s', (target, hand, finger) => {
    expect(keySequence(ES_LAYOUT, target)[0]?.key).toMatchObject({ hand, finger });
  });

  it('todas las teclas con voz se pueden señalar, salvo las que no están en el teclado', () => {
    const missing = Object.values(KEY_GROUPS)
      .flat()
      .filter((key) => keySequence(ES_LAYOUT, key).length === 0);
    expect(missing).toEqual(['Delete', 'Escape', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown']);
  });

  it.each([
    ['KeyQ', 'q', true],
    ['KeyQ', 'Q', true],
    ['KeyA', 'á', true],
    ['KeyE', '€', true],
    ['Semicolon', 'Ñ', true],
    ['Backslash', 'ç', true],
    ['Digit7', '/', true],
    ['Numpad7', '7', true],
    ['KeyQ', 'a', false],
    ['Semicolon', ';', false],
    ['Semicolon', 'n', false],
  ])('%s escribe %j: ¿distribución española? %s', (code, char, expected) => {
    expect(matchesLayout(ES_LAYOUT, code, char)).toBe(expected);
  });
});

it('solo combina acentos con letras que los admiten', () => {
  expect(combine('´', 'E')).toBe('É');
  expect(combine('~', 'n')).toBe('ñ');
  expect(combine('´', 'n')).toBeNull();
  expect(combine('´', 'á')).toBeNull();
});

describe('KeyInput', () => {
  let zone: HTMLElement;
  let input: KeyInput;
  let presses: string[];
  let last: KeyPress | undefined;

  beforeEach(() => {
    zone = document.createElement('div');
    zone.innerHTML = '<button></button>';
    document.body.append(zone);
    input = createKeyInput(zone, ES_LAYOUT);
    presses = [];
    last = undefined;
    input.subscribe((press) => {
      last = press;
      presses.push(`${press.type}:${press.key}`);
    });
  });

  afterEach(() => {
    input.destroy();
    zone.remove();
  });

  function press(code: string, key: string, init: KeyboardEventInit = {}, target: Element = zone) {
    const event = new KeyboardEvent('keydown', { code, key, bubbles: true, cancelable: true, ...init });
    target.dispatchEvent(event);
    return event;
  }

  it('entrega el carácter y evita la acción del navegador', () => {
    expect(press('Semicolon', 'ñ').defaultPrevented).toBe(true);
    expect(press('Space', ' ').defaultPrevented).toBe(true);
    press('Backspace', 'Backspace');
    press('ShiftLeft', 'Shift');
    expect(presses).toEqual(['char:ñ', 'char: ', 'named:Backspace', 'modifier:Shift']);
  });

  it('normaliza el carácter descompuesto', () => {
    press('KeyA', 'á');
    expect(presses).toEqual(['char:á']);
  });

  it.each([
    ['sin componer', 'a', 'á'],
    ['ya compuesta', 'á', 'á'],
    ['mayúscula', 'A', 'Á'],
    ['que no casa', '´n', 'n'],
    ['espacio', ' ', '´'],
  ])('tecla muerta y letra %s', (_, key, expected) => {
    expect(press('Quote', 'Dead').defaultPrevented).toBe(false);
    press('ShiftLeft', 'Shift'); // Mayús no pierde el acento
    press('KeyX', key);
    expect(presses).toEqual(['dead:´', 'modifier:Shift', `char:${expected}`]);
  });

  it('diéresis con Mayús y virgulilla con Alt Gr', () => {
    press('Quote', 'Dead', { shiftKey: true });
    press('KeyU', 'u');
    press('Digit4', 'Dead', { ctrlKey: true, altKey: true, modifierAltGraph: true });
    press('KeyN', 'n');
    expect(presses).toEqual(['dead:¨', 'char:ü', 'dead:~', 'char:ñ']);
  });

  it('olvida el acento al borrar o al perder el foco', () => {
    press('Quote', 'Dead');
    press('Backspace', 'Backspace');
    press('KeyA', 'a');
    press('Quote', 'Dead');
    zone.dispatchEvent(new FocusEvent('blur'));
    press('KeyE', 'e');
    expect(presses.filter((item) => item.startsWith('char'))).toEqual(['char:a', 'char:e']);
  });

  it.each([
    ['Tab', {}],
    ['Escape', {}],
    ['F2', {}],
    ['Process', {}],
    ['Unidentified', {}],
    ['c', { ctrlKey: true }],
    ['f', { altKey: true }],
    ['r', { metaKey: true }],
    [' ', { ctrlKey: true, altKey: true }],
  ])('nunca captura %s %j', (key, init) => {
    expect(press('', key, init).defaultPrevented).toBe(false);
    expect(presses).toEqual([]);
  });

  it('admite Alt Gr para escribir', () => {
    press('Digit2', '@', { ctrlKey: true, altKey: true, modifierAltGraph: true });
    expect(presses).toEqual(['char:@']);
  });

  it('ignora la repetición, sin dejar que desplace la página', () => {
    expect(press('Space', ' ', { repeat: true }).defaultPrevented).toBe(true);
    press('Quote', 'Dead', { repeat: true });
    press('ShiftLeft', 'Shift', { repeat: true });
    expect(presses).toEqual([]);
  });

  it('un botón con foco conserva sus teclas', () => {
    const button = zone.querySelector('button');
    expect(button && press('Space', ' ', {}, button).defaultPrevented).toBe(false);
    expect(presses).toEqual([]);
  });

  it('avisa de Bloq Mayús', () => {
    press('KeyA', 'A', { modifierCapsLock: true });
    expect(last).toEqual({ type: 'char', key: 'A', code: 'KeyA', capsLock: true });
  });

  it('deja de avisar al cancelar la suscripción', () => {
    const fn = vi.fn();
    input.subscribe(fn)();
    press('KeyA', 'a');
    expect(fn).not.toHaveBeenCalled();
  });
});
