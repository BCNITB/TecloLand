import type { VoiceEngine } from './types';

export interface SpeechDeps {
  synth: SpeechSynthesis;
  createUtterance: (text: string) => SpeechSynthesisUtterance;
}

export interface SpeechEngine extends VoiceEngine {
  findVoice(): Promise<SpeechSynthesisVoice | null>;
}

const VOICES_TIMEOUT = 1000;
const START_TIMEOUT = 4000;

/** Solo voces locales (el texto no sale del dispositivo); mejor la de España. */
export function pickVoice(voices: readonly SpeechSynthesisVoice[]): SpeechSynthesisVoice | null {
  const lang = (voice: SpeechSynthesisVoice) => voice.lang.replace('_', '-').toLowerCase();
  const spanish = voices.filter((voice) => voice.localService && /^es(-|$)/.test(lang(voice)));
  return spanish.find((voice) => lang(voice) === 'es-es') ?? spanish[0] ?? null;
}

/** Con `null` (navegador sin síntesis) nunca puede hablar. */
export function createSpeechEngine(deps: SpeechDeps | null): SpeechEngine {
  let loading: Promise<void> | null = null;

  // Algunos navegadores cargan las voces tarde y avisan con `voiceschanged`.
  function waitForVoices(synth: SpeechSynthesis): Promise<void> {
    return new Promise((resolve) => {
      setTimeout(resolve, VOICES_TIMEOUT);
      synth.addEventListener?.('voiceschanged', () => resolve(), { once: true });
    });
  }

  async function findVoice() {
    if (!deps) return null;
    if (deps.synth.getVoices().length === 0) {
      loading ??= waitForVoices(deps.synth);
      await loading;
    }
    return pickVoice(deps.synth.getVoices());
  }

  return {
    channel: 'speech',
    findVoice,
    canSpeak: async () => (await findVoice()) !== null,
    unlock() {
      const voice = deps && pickVoice(deps.synth.getVoices());
      if (!deps || !voice) return;
      // iOS solo permite hablar más tarde si la primera vez fue dentro de un gesto.
      const utterance = deps.createUtterance(' ');
      Object.assign(utterance, { voice, lang: voice.lang, volume: 0 });
      deps.synth.speak(utterance);
    },
    async speak({ text, spoken = text }, { rate, volume }, signal) {
      const voice = await findVoice();
      if (!deps || !voice || signal.aborted) return false;
      const { synth } = deps;
      const utterance = deps.createUtterance(spoken);
      Object.assign(utterance, { voice, lang: voice.lang, rate, volume });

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
