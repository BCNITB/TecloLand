import { settings } from '../settings';
import { createAudioEngine } from './audioEngine';
import { createMissingNotice } from './missingNotice';
import { createVoiceService } from './service';
import { createSpeechEngine, languageOf } from './speechEngine';
import type { VoiceEngine } from './types';

export { attachVoiceControls } from './controls';
export {
  clipMessage,
  feedbackMessage,
  fingerHintMessage,
  KEY_GROUPS,
  keyMessage,
  spokenMessage,
} from './messages';
export type { VoiceEvent, VoiceMessage, VoicePriority } from './types';

/** Voz del sistema elegida; `null`: la recomendada. */
function chosenId(): string | null {
  const choice = settings.get().voice;
  return choice?.source === 'system' ? choice.id : null;
}

const audio = createAudioEngine({
  baseUrl: `${import.meta.env.BASE_URL}audio/es/`,
  fetch: (url) => fetch(url),
  createAudio: () => new Audio(),
  createUrl: (blob) => URL.createObjectURL(blob),
});

const speech = createSpeechEngine(
  'speechSynthesis' in window
    ? { synth: window.speechSynthesis, createUtterance: (text) => new SpeechSynthesisUtterance(text) }
    : null,
  chosenId,
);

/** Falso también sin ninguna elegida. */
async function hasChosen(): Promise<boolean> {
  const id = chosenId();
  return id !== null && (await speech.listVoices()).some((voice) => voice.voiceURI === id);
}

// Quien elige una voz del sistema la oye siempre; si falta, se vuelve al orden normal.
const recorded: VoiceEngine = {
  ...audio,
  canSpeak: async (message) => !(await hasChosen()) && audio.canSpeak(message),
};

// Con lector de pantalla la voz propia calla: el texto se anuncia por `aria-live`.
const isMuted = () => !settings.get().voiceOn || settings.get().screenReaderMode;

export const voice = createVoiceService({
  engines: [recorded, speech],
  isMuted,
  prosody: () => {
    const { voiceRate, voiceVolume, voicePitch } = settings.get();
    return { rate: voiceRate, volume: voiceVolume, pitch: voicePitch };
  },
});

settings.subscribe(() => {
  if (isMuted()) voice.stop();
});

/** Avisa, una vez por perfil y visita, de que la voz elegida falta en este dispositivo. */
export const noticeMissingVoice = createMissingNotice({
  isMissing: async () => chosenId() !== null && !isMuted() && !(await hasChosen()),
  say: (message) => void voice.say(message),
});

export interface DeviceVoice {
  id: string;
  name: string;
  /** Sin región: «es», «ca»… */
  language: string;
}

/** Voces que se pueden elegir, de cualquier idioma. */
export async function deviceVoices(): Promise<DeviceVoice[]> {
  const voices = await speech.listVoices();
  return voices.map((voice) => ({ id: voice.voiceURI, name: voice.name, language: languageOf(voice) }));
}

export const subscribeDeviceVoices = speech.subscribeVoices;

/** Nombre de la voz del dispositivo que habla, o `null` si no hay ninguna local. */
export async function deviceVoiceName(): Promise<string | null> {
  return (await speech.findVoice())?.name ?? null;
}
