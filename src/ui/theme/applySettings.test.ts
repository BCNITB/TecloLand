import { expect, it } from 'vitest';
import { DEFAULT_SETTINGS } from '../../core/settings';
import { applySettings, resolveTheme } from './applySettings';

const none = () => false;
const only = (text: string) => (query: string) => query.includes(text);

it('sigue al sistema solo si así se elige', () => {
  expect(resolveTheme('system', none)).toBe('light');
  expect(resolveTheme('system', only('color-scheme'))).toBe('dark');
  expect(resolveTheme('system', only('contrast'))).toBe('highContrast');
  expect(resolveTheme('light', only('color-scheme'))).toBe('light');
});

it('vuelca los ajustes en la raíz', () => {
  const root = document.createElement('div');
  applySettings({ ...DEFAULT_SETTINGS, textScale: 1.5, font: 'openDyslexic' }, root, none);
  expect(root.dataset).toMatchObject({ theme: 'light', font: 'openDyslexic', motion: 'full' });
  expect(root.style.getPropertyValue('--text-scale')).toBe('1.5');
});

it('reduce el movimiento si lo pide el ajuste o el sistema', () => {
  const root = document.createElement('div');
  applySettings({ ...DEFAULT_SETTINGS, motion: 'reduced' }, root, none);
  expect(root.dataset.motion).toBe('reduced');
  applySettings(DEFAULT_SETTINGS, root, only('reduced-motion'));
  expect(root.dataset.motion).toBe('reduced');
});
