import { describe, expect, it, vi } from 'vitest';
import manifest from '../../../public/audio/es/manifest.json';
import { LOCALES, setLocale } from '../../i18n';
import es from '../../i18n/es.json';
import { parseManifest } from './audioEngine';
import { attachVoiceControls } from './controls';
import { feedbackMessage, KEY_GROUPS, keyMessage } from './messages';
import type { VoiceService } from './service';

it('los nombres se dicen en el idioma activo', () => {
  setLocale('gl');
  expect(keyMessage('J')).toMatchObject({ text: 'iota maiúscula', lang: 'gl' });
  setLocale('ca');
  expect([...'àçï·'].map((key) => keyMessage(key)?.text)).toEqual([
    'a amb accent greu',
    'ce trencada',
    'i amb dièresi',
    'punt volat',
  ]);
  setLocale('es');
});

describe('keyMessage', () => {
  it.each([
    ['a', 'a'],
    ['ñ', 'eñe'],
    ['Ñ', 'eñe mayúscula'],
    ['Á', 'a con tilde mayúscula'],
    ['ñ', 'eñe'],
    ['ü', 'u con diéresis'],
    ['w', 'uve doble'],
    ['7', 'siete'],
    [';', 'punto y coma'],
    [' ', 'espacio'],
    ['Enter', 'intro'],
    ['Shift', 'tecla mayúsculas'],
  ])('%j se dice «%s»', (key, text) => {
    expect(keyMessage(key)?.text).toBe(text);
  });

  it('no nombra lo que no es una tecla con nombre', () => {
    expect(['Dead', 'F5', 'Process', 'toString', ''].map(keyMessage)).toEqual(Array(5).fill(null));
  });

  it('un carácter desconocido se dice tal cual, sin audio', () => {
    expect(keyMessage('漢')).toEqual({ text: '漢' });
  });

  it.each(LOCALES)(
    'en %s, todas las teclas de la pantalla de pruebas tienen nombre propio y audio',
    (locale) => {
      setLocale(locale);
      const messages = Object.values(KEY_GROUPS).flat().map(keyMessage);
      expect(messages.every((message) => (message?.clips?.length ?? 0) > 0)).toBe(true);
      const texts = messages.map((message) => message?.text);
      setLocale('es');
      expect(new Set(texts).size).toBe(texts.length);
    },
  );
});

it('el feedback rota y no se repite con «repetir»', () => {
  const texts = [0, 1, 2, 3].map((turn) => feedbackMessage('hit', turn).text);
  expect(new Set(texts).size).toBe(3);
  expect(texts[3]).toBe(texts[0]);
  expect(feedbackMessage('miss').repeatable).toBe(false);
});

it('el manifest solo nombra textos que existen', () => {
  expect([...parseManifest(manifest).keys()].filter((id) => !(`voice.${id}` in es))).toEqual([]);
});

it('los controles desbloquean con un gesto y repiten con F2 sin modificadores', () => {
  const voice = { unlock: vi.fn(), repeat: vi.fn(), stop: vi.fn() };
  const detach = attachVoiceControls(voice as unknown as VoiceService);
  const press = (key: string, init: KeyboardEventInit = {}) =>
    window.dispatchEvent(new KeyboardEvent('keydown', { key, ...init }));
  press('Escape');
  expect(voice.unlock).not.toHaveBeenCalled();
  window.dispatchEvent(new MouseEvent('click'));
  expect(voice.unlock).toHaveBeenCalledOnce();
  press('F2');
  press('F2', { repeat: true });
  press('F2', { ctrlKey: true });
  detach();
  press('F2');
  expect(voice.repeat).toHaveBeenCalledOnce();
});
