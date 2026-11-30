import { CAR_IDS } from '../rewards/cars';
import { DEFAULT_LOCALE, isLocale, parseLocale, type Locale } from '../../i18n/locale';

export const SETTING_OPTIONS = {
  theme: ['system', 'light', 'dark', 'highContrast'],
  textScale: [1, 1.25, 1.5, 2],
  font: ['lexend', 'openDyslexic'],
  motion: ['system', 'reduced'],
  objectScale: [1, 1.25, 1.5],
  ageLevel: ['6-8', '9-12'],
  /** Coche de Carrera. */
  car: CAR_IDS,
  /** Escenario de Lluvia mágica. */
  catchTheme: ['forest', 'space', 'sea'],
} as const;

export const SETTING_RANGES = {
  voiceRate: { min: 0.5, max: 1.5, step: 0.1 },
  voiceVolume: { min: 0, max: 1, step: 0.1 },
  voicePitch: { min: 0.5, max: 1.5, step: 0.1 },
  effectsVolume: { min: 0, max: 1, step: 0.1 },
  musicVolume: { min: 0, max: 1, step: 0.1 },
} as const;

type Choices = { [K in keyof typeof SETTING_OPTIONS]: (typeof SETTING_OPTIONS)[K][number] };

type Ranges = Record<keyof typeof SETTING_RANGES, number>;

/** Se guarda aunque falte en este equipo, por si vuelve a estar. */
export interface VoiceChoice {
  readonly id: string;
  readonly source: 'recorded' | 'system';
}

export interface Settings extends Choices, Ranges {
  schemaVersion: 2;
  locale: Locale;
  /** `null`: la recomendada. */
  voice: VoiceChoice | null;
  voiceOn: boolean;
  screenReaderMode: boolean;
  soundsOn: boolean;
  musicOn: boolean;
  /** Teclado, manos y pista de dedo también en los juegos. */
  gameKeyboardHelp: boolean;
  noTimeLimits: boolean;
}

export type SettingsPatch = Partial<Omit<Settings, 'schemaVersion'>>;

export const DEFAULT_SETTINGS: Readonly<Settings> = {
  schemaVersion: 2,
  locale: DEFAULT_LOCALE,
  voice: null,
  voiceOn: true,
  voiceRate: 1,
  voiceVolume: 1,
  voicePitch: 1,
  effectsVolume: 1,
  musicVolume: 0.5,
  screenReaderMode: false,
  soundsOn: true,
  musicOn: false,
  gameKeyboardHelp: false,
  theme: 'system',
  textScale: 1,
  font: 'lexend',
  motion: 'system',
  objectScale: 1,
  ageLevel: '6-8',
  car: 'classic',
  catchTheme: 'forest',
  noTimeLimits: true,
};

function oneOf<T>(options: readonly T[], value: unknown, fallback: T): T {
  return options.find((option) => option === value) ?? fallback;
}

function bool(value: unknown, fallback: boolean): boolean {
  return typeof value === 'boolean' ? value : fallback;
}

function inRange(key: keyof typeof SETTING_RANGES, value: unknown): number {
  const { min, max } = SETTING_RANGES[key];
  if (typeof value !== 'number' || !Number.isFinite(value)) return DEFAULT_SETTINGS[key];
  return Math.min(max, Math.max(min, value));
}

type Json = Record<string, unknown>;

function object(value: unknown): Json {
  return typeof value === 'object' && value !== null ? (value as Json) : {};
}

function voiceChoice(value: unknown): VoiceChoice | null {
  const { id, source } = object(value);
  if (typeof id !== 'string' || id === '') return null;
  return source === 'recorded' || source === 'system' ? { id, source } : null;
}

/** La versión 1 es de cuando la app solo estaba en castellano. Las demás solo se validan. */
export function migrateSettings(raw: unknown): Json {
  const data = object(raw);
  if (data.schemaVersion !== 1) return data;
  return { ...data, locale: isLocale(data.locale) ? data.locale : 'es' };
}

/** Acepta cualquier dato guardado: lo inválido o ausente vuelve a su valor inicial. */
export function parseSettings(raw: unknown): Settings {
  const data = migrateSettings(raw);
  const d = DEFAULT_SETTINGS;
  return {
    schemaVersion: 2,
    locale: parseLocale(data.locale),
    voice: voiceChoice(data.voice),
    voiceOn: bool(data.voiceOn, d.voiceOn),
    voiceRate: inRange('voiceRate', data.voiceRate),
    voiceVolume: inRange('voiceVolume', data.voiceVolume),
    voicePitch: inRange('voicePitch', data.voicePitch),
    effectsVolume: inRange('effectsVolume', data.effectsVolume),
    musicVolume: inRange('musicVolume', data.musicVolume),
    screenReaderMode: bool(data.screenReaderMode, d.screenReaderMode),
    soundsOn: bool(data.soundsOn, d.soundsOn),
    musicOn: bool(data.musicOn, d.musicOn),
    gameKeyboardHelp: bool(data.gameKeyboardHelp, d.gameKeyboardHelp),
    theme: oneOf(SETTING_OPTIONS.theme, data.theme, d.theme),
    textScale: oneOf(SETTING_OPTIONS.textScale, data.textScale, d.textScale),
    font: oneOf(SETTING_OPTIONS.font, data.font, d.font),
    motion: oneOf(SETTING_OPTIONS.motion, data.motion, d.motion),
    objectScale: oneOf(SETTING_OPTIONS.objectScale, data.objectScale, d.objectScale),
    ageLevel: oneOf(SETTING_OPTIONS.ageLevel, data.ageLevel, d.ageLevel),
    car: oneOf(SETTING_OPTIONS.car, data.car, d.car),
    catchTheme: oneOf(SETTING_OPTIONS.catchTheme, data.catchTheme, d.catchTheme),
    noTimeLimits: bool(data.noTimeLimits, d.noTimeLimits),
  };
}
