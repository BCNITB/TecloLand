import type { Page } from '@playwright/test';

type Said = { text: string; rate: number; volume: number; pitch: number; voice: string | undefined };
type FakeWindow = Window & { said: Said[]; installVoice: (voice: FakeVoice) => void };

/** Síntesis simulada: registra lo dicho y termina enseguida. */
type FakeVoice = Pick<SpeechSynthesisVoice, 'lang' | 'localService' | 'name' | 'voiceURI'>;

export async function fakeSpeech(page: Page, voices: FakeVoice[]) {
  await page.addInitScript((list) => {
    const target = new EventTarget();
    const said: unknown[] = [];
    class Utterance {
      onstart?: () => void;
      onend?: () => void;
      voice?: { name: string };
      lang = '';
      rate = 1;
      volume = 1;
      pitch = 1;
      constructor(public text: string) {}
    }
    const synth = {
      getVoices: () => list,
      cancel: () => undefined,
      addEventListener: target.addEventListener.bind(target),
      removeEventListener: target.removeEventListener.bind(target),
      speak: (u: Utterance) => {
        const { text, rate, volume, pitch, voice } = u;
        if (text.trim()) said.push({ text, rate, volume, pitch, voice: voice?.name });
        setTimeout(() => {
          u.onstart?.();
          u.onend?.();
        });
      },
    };
    Object.defineProperty(window, 'speechSynthesis', { value: synth });
    Object.defineProperty(window, 'SpeechSynthesisUtterance', { value: Utterance });
    const installVoice = (voice: (typeof list)[number]) => {
      list.push(voice);
      target.dispatchEvent(new Event('voiceschanged'));
    };
    Object.assign(window, { said, installVoice });
  }, voices);
}

export const LOCAL = { lang: 'es-ES', localService: true, name: 'Voz local', voiceURI: 'local' };
export const REMOTE = { lang: 'es-ES', localService: false, name: 'Voz remota', voiceURI: 'remota' };
export const OTHER = { lang: 'es-MX', localService: true, name: 'Otra voz', voiceURI: 'otra' };
export const CATALAN = { lang: 'ca-ES', localService: true, name: 'Microsoft Herena', voiceURI: 'herena' };
export const ENGLISH = { lang: 'en-US', localService: true, name: 'Microsoft Zira', voiceURI: 'zira' };
export const said = (page: Page) => page.evaluate(() => (window as unknown as FakeWindow).said);

const own = (locale: string): FakeVoice => ({
  lang: `${locale}-ES`,
  localService: true,
  name: `Voz ${locale}`,
  voiceURI: locale,
});
export const GALICIAN = own('gl');
/** Una voz local de cada idioma de la app. */
export const ALL_LOCALES = [GALICIAN, own('es'), own('ca'), own('eu')];

export const installVoice = (page: Page, voice: FakeVoice) =>
  page.evaluate((v) => (window as unknown as FakeWindow).installVoice(v), voice);
