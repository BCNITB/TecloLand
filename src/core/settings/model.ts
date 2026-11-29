export const SETTING_OPTIONS = {
  theme: ['system', 'light', 'dark', 'highContrast'],
  textScale: [1, 1.25, 1.5, 2],
  font: ['lexend', 'openDyslexic'],
  motion: ['system', 'reduced'],
} as const;

export const SETTING_RANGES = {
  voiceRate: { min: 0.5, max: 1.5, step: 0.1 },
  voiceVolume: { min: 0, max: 1, step: 0.1 },
} as const;

type Choices = { [K in keyof typeof SETTING_OPTIONS]: (typeof SETTING_OPTIONS)[K][number] };

export interface Settings extends Choices {
  schemaVersion: 1;
  voiceOn: boolean;
  voiceRate: number;
  voiceVolume: number;
  screenReaderMode: boolean;
  soundsOn: boolean;
  noTimeLimits: boolean;
}

export type SettingsPatch = Partial<Omit<Settings, 'schemaVersion'>>;

export const DEFAULT_SETTINGS: Readonly<Settings> = {
  schemaVersion: 1,
  voiceOn: true,
  voiceRate: 1,
  voiceVolume: 1,
  screenReaderMode: false,
  soundsOn: true,
  theme: 'system',
  textScale: 1,
  font: 'lexend',
  motion: 'system',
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

/** Acepta cualquier dato guardado: lo inválido o ausente vuelve a su valor inicial. */
export function parseSettings(raw: unknown): Settings {
  const data = (typeof raw === 'object' && raw !== null ? raw : {}) as Record<string, unknown>;
  const d = DEFAULT_SETTINGS;
  return {
    schemaVersion: 1,
    voiceOn: bool(data.voiceOn, d.voiceOn),
    voiceRate: inRange('voiceRate', data.voiceRate),
    voiceVolume: inRange('voiceVolume', data.voiceVolume),
    screenReaderMode: bool(data.screenReaderMode, d.screenReaderMode),
    soundsOn: bool(data.soundsOn, d.soundsOn),
    theme: oneOf(SETTING_OPTIONS.theme, data.theme, d.theme),
    textScale: oneOf(SETTING_OPTIONS.textScale, data.textScale, d.textScale),
    font: oneOf(SETTING_OPTIONS.font, data.font, d.font),
    motion: oneOf(SETTING_OPTIONS.motion, data.motion, d.motion),
    noTimeLimits: bool(data.noTimeLimits, d.noTimeLimits),
  };
}
