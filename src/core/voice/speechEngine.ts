import type { VoiceEngine, VoiceMessage } from './types';

export interface SpeechDeps {
  synth: SpeechSynthesis;
  createUtterance: (text: string) => SpeechSynthesisUtterance;
}

export interface SpeechChoice {
  /** El de la interfaz. */
  locale: () => string;
  /** `voiceURI` elegida para un idioma; `null`: la recomendada. */
  chosenId: (locale: string) => string | null;
}

export interface SpeechEngine extends VoiceEngine {
  /** La que habla en el idioma de la interfaz, o `null`. */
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

/** La elegida (puede ser de otro idioma); si falta, una de `locale`, mejor la de España. */
export function pickVoice(
  voices: readonly SpeechSynthesisVoice[],
  locale: string,
  chosenId: string | null = null,
): SpeechSynthesisVoice | null {
  const local = localVoices(voices);
  const chosen = local.find((voice) => voice.voiceURI === chosenId);
  if (chosen) return chosen;
  const own = local.filter((voice) => languageOf(voice) === locale);
  return own.find((voice) => tag(voice) === `${locale}-es`) ?? own[0] ?? null;
}

/** La del idioma del mensaje; si no hay, la de la interfaz. */
export function voiceFor(
  { lang }: VoiceMessage,
  voices: readonly SpeechSynthesisVoice[],
  { locale, chosenId }: SpeechChoice,
): SpeechSynthesisVoice | null {
  const pick = (code: string) => pickVoice(voices, code, chosenId(code));
  return pick(lang ?? locale()) ?? pick(locale());
}

/** Con `null` (navegador sin síntesis) nunca puede hablar. */
export function createSpeechEngine(deps: SpeechDeps | null, choice: SpeechChoice): SpeechEngine {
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

  const findFor = async (message: VoiceMessage) => voiceFor(message, await allVoices(), choice);

  return {
    channel: 'speech',
    findVoice: () => findFor({ text: '' }),
    listVoices: async () => localVoices(await allVoices()),
    subscribeVoices(fn) {
      deps?.synth.addEventListener?.('voiceschanged', fn);
      return () => deps?.synth.removeEventListener?.('voiceschanged', fn);
    },
    canSpeak: async (message) => (await findFor(message)) !== null,
    unlock() {
      // Vale cualquiera: no se oye, y el idioma puede cambiar después.
      const voice = deps && localVoices(deps.synth.getVoices())[0];
      if (!deps || !voice) return;
      // iOS solo permite hablar más tarde si la primera vez fue dentro de un gesto.
      const utterance = deps.createUtterance(' ');
      Object.assign(utterance, { voice, lang: voice.lang, volume: 0 });
      deps.synth.speak(utterance);
    },
    async speak(message, { rate, volume, pitch }, signal) {
      const voice = await findFor(message);
      if (!deps || !voice || signal.aborted) return false;
      const { synth } = deps;
      const { text } = message;
      const utterance = deps.createUtterance(text);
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
          timer = setTimeout(giveUpWaiting, 5000 + (text.length * 200) / rate);
        };
        utterance.onend = () => finish(true);
        utterance.onerror = () => finish(false);
        synth.speak(utterance);
      });
    },
  };
}
