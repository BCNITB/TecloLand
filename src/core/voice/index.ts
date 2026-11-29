import { settings } from '../settings';
import { createAudioEngine } from './audioEngine';
import { createVoiceService } from './service';
import { createSpeechEngine } from './speechEngine';

export { attachVoiceControls } from './controls';
export { clipMessage, feedbackMessage, KEY_GROUPS, keyMessage, spokenMessage } from './messages';
export type { VoiceEvent, VoiceMessage, VoicePriority } from './types';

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
);

// Con lector de pantalla la voz propia calla: el texto se anuncia por `aria-live`.
const isMuted = () => !settings.get().voiceOn || settings.get().screenReaderMode;

export const voice = createVoiceService({
  engines: [audio, speech],
  isMuted,
  prosody: () => ({ rate: settings.get().voiceRate, volume: settings.get().voiceVolume }),
});

settings.subscribe(() => {
  if (isMuted()) voice.stop();
});

/** Nombre de la voz en español del dispositivo, o `null` si no hay ninguna local. */
export async function deviceVoiceName(): Promise<string | null> {
  return (await speech.findVoice())?.name ?? null;
}
