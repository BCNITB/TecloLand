import { isLocale, tIn, VOICE_LOCALE } from '../../i18n';
import type { VoiceEngine, VoiceMessage } from './types';

export interface SpeechDeps {
  synth: SpeechSynthesis;
  createUtterance: (text: string) => SpeechSynthesisUtterance;
}

export interface SpeechEngine extends VoiceEngine {
  /** La que habla ahora, o `null`. */
  findVoice(): Promise<SpeechSynthesisVoice | null>;
  /** Las que se pueden elegir. */
  listVoices(): Promise<readonly SpeechSynthesisVoice[]>;
  /** Avisa si el dispositivo carga o quita voces. */
  subscribeVoices(fn: () => void): () => void;
}

const VOICES_TIMEOUT = 1000;
const START_TIMEOUT = 4000;

const tag = (voice: SpeechSynthesisVoice) => voice.lang.replace('_', '-').toLowerCase();

/** Idioma de una voz, sin región. */
export const languageOf = (voice: SpeechSynthesisVoice) => tag(voice).split('-')[0] ?? '';

/** Voces locales (el texto no sale del dispositivo) de cualquier idioma, sin repetidas. */
export function localVoices(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice[] {
  const local = voices.filter((voice) => voice.localService);
  return [...new Map(local.map((voice) => [voice.voiceURI, voice])).values()];
}

/** La elegida; si falta, una en castellano, mejor la de España. */
export function pickVoice(
  voices: readonly SpeechSynthesisVoice[],
  chosenId: string | null = null,
): SpeechSynthesisVoice | null {
  const local = localVoices(voices);
  const chosen = local.find((voice) => voice.voiceURI === chosenId);
  if (chosen) return chosen;
  const spanish = local.filter((voice) => languageOf(voice) === VOICE_LOCALE);
  return spanish.find((voice) => tag(voice) === 'es-es') ?? spanish[0] ?? null;
}

/** Como `pickVoice`, pero lo que está en castellano lo dice, si puede, una voz en castellano. */
export function voiceFor(
  { lang }: VoiceMessage,
  voices: readonly SpeechSynthesisVoice[],
  chosenId: string | null,
): SpeechSynthesisVoice | null {
  const voice = pickVoice(voices, chosenId);
  if (lang !== VOICE_LOCALE || !voice || languageOf(voice) === VOICE_LOCALE) return voice;
  return pickVoice(voices) ?? voice;
}

/** Cada voz habla su idioma, si la app lo tiene; si no, castellano. */
export function textFor({ text, spoken = text, clips }: VoiceMessage, voice: SpeechSynthesisVoice): string {
  const locale = languageOf(voice);
  if (!clips || locale === VOICE_LOCALE || !isLocale(locale)) return spoken;
  return clips.map((id) => tIn(locale, `voice.${id}`)).join(' ');
}

/** Con `null` (navegador sin síntesis) nunca puede hablar. */
export function createSpeechEngine(
  deps: SpeechDeps | null,
  chosenId: () => string | null = () => null,
): SpeechEngine {
  let loading: Promise<void> | null = null;

  // Algunos navegadores cargan las voces tarde y avisan con `voiceschanged`.
  function waitForVoices(synth: SpeechSynthesis): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, VOICES_TIMEOUT);
      synth.addEventListener?.('voiceschanged', () => resolve(), { once: true });
    });
  }

  async function allVoices(): Promise<readonly SpeechSynthesisVoice[]> {
    if (!deps) return [];
    if (deps.synth.getVoices().length === 0) {
      loading ??= waitForVoices(deps.synth);
      await loading;
    }
    return deps.synth.getVoices();
  }

  const findVoice = async () => pickVoice(await allVoices(), chosenId());

  return {
    channel: 'speech',
    findVoice,
    listVoices: async () => localVoices(await allVoices()),
    subscribeVoices(fn) {
      deps?.synth.addEventListener?.('voiceschanged', fn);
      return () => deps?.synth.removeEventListener?.('voiceschanged', fn);
    },
    canSpeak: async () => (await findVoice()) !== null,
    unlock() {
      const voice = deps && pickVoice(deps.synth.getVoices(), chosenId());
      if (!deps || !voice) return;
      // iOS solo permite hablar más tarde si la primera vez fue dentro de un gesto.
      const utterance = deps.createUtterance(' ');
      Object.assign(utterance, { voice, lang: voice.lang, volume: 0 });
      deps.synth.speak(utterance);
    },
    async speak(message, { rate, volume, pitch }, signal) {
      const voice = voiceFor(message, await allVoices(), chosenId());
      if (!deps || !voice || signal.aborted) return false;
      const { synth } = deps;
      const spoken = textFor(message, voice);
      const utterance = deps.createUtterance(spoken);
      Object.assign(utterance, { voice, lang: voice.lang, rate, volume, pitch });

      return new Promise<boolean>((resolve) => {
        const finish = (done: boolean) => {
          clearTimeout(timer);
          signal.removeEventListener('abort', cancel);
          utterance.onstart = utterance.onend = utterance.onerror = null;
          resolve(done);
        };
        const cancel = () => {
          synth.cancel();
          finish(false);
        };
        const giveUpWaiting = () => {
          synth.cancel();
          finish(true);
        };
        // Vigilancia: hay navegadores que nunca avisan del comienzo o del final.
        let timer = setTimeout(cancel, START_TIMEOUT);
        signal.addEventListener('abort', cancel);
        utterance.onstart = () => {
          clearTimeout(timer);
          timer = setTimeout(giveUpWaiting, 5000 + (spoken.length * 200) / rate);
        };
        utterance.onend = () => finish(true);
        utterance.onerror = () => finish(false);
        synth.speak(utterance);
      });
    },
  };
}
