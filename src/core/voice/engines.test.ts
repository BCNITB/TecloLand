import { afterEach, describe, expect, it, vi } from 'vitest';
import { createAudioEngine, parseManifest } from './audioEngine';
import { createSpeechEngine, pickVoice } from './speechEngine';
import type { VoiceMessage } from './types';

afterEach(() => void vi.useRealTimers());

const prosody = { rate: 0.8, volume: 0.5 };
const flush = () => new Promise((resolve) => setTimeout(resolve));

function fakeVoice(lang: string, localService = true, name = lang): SpeechSynthesisVoice {
  return { lang, localService, name, default: false, voiceURI: name };
}

describe('pickVoice', () => {
  it('prefiere la de España y admite otras en español', () => {
    const mx = fakeVoice('es-MX');
    expect(pickVoice([fakeVoice('en-US'), mx, fakeVoice('es_ES')])?.lang).toBe('es_ES');
    expect(pickVoice([fakeVoice('en-US'), mx])).toBe(mx);
  });

  it('descarta las que envían el texto fuera y las de otro idioma', () => {
    expect(pickVoice([fakeVoice('es-ES', false), fakeVoice('est-EE'), fakeVoice('en-US')])).toBeNull();
  });
});

describe('síntesis', () => {
  function setup(voices = [fakeVoice('es-ES')]) {
    const target = new EventTarget();
    const synth = {
      getVoices: () => voices,
      speak: vi.fn<(utterance: SpeechSynthesisUtterance) => void>(),
      cancel: vi.fn(),
      addEventListener: target.addEventListener.bind(target),
    };
    const engine = createSpeechEngine({
      synth: synth as unknown as SpeechSynthesis,
      createUtterance: (text) => ({ text }) as SpeechSynthesisUtterance,
    });
    const load = (loaded: SpeechSynthesisVoice[]) => {
      voices = loaded;
      target.dispatchEvent(new Event('voiceschanged'));
    };
    return { engine, synth, load, said: () => synth.speak.mock.calls[0]?.[0] };
  }

  const speak = (engine: ReturnType<typeof setup>['engine'], signal = new AbortController().signal) =>
    engine.speak({ text: 'eñe' }, prosody, signal);

  it('habla con la voz, velocidad y volumen elegidos', async () => {
    const { engine, said } = setup();
    const done = speak(engine);
    await flush();
    expect(said()).toMatchObject({ text: 'eñe', lang: 'es-ES', ...prosody });
    said()?.onend?.({} as SpeechSynthesisEvent);
    expect(await done).toBe(true);
  });

  it('avisa si falla', async () => {
    const { engine, said } = setup();
    const done = speak(engine);
    await flush();
    said()?.onerror?.({} as SpeechSynthesisErrorEvent);
    expect(await done).toBe(false);
  });

  it('al abortar calla en el acto', async () => {
    const { engine, synth } = setup();
    const controller = new AbortController();
    const done = speak(engine, controller.signal);
    await flush();
    controller.abort();
    expect(synth.cancel).toHaveBeenCalledOnce();
    expect(await done).toBe(false);
  });

  it('no se queda esperando a un navegador que no empieza o no termina', async () => {
    vi.useFakeTimers();
    const silent = setup();
    const never = speak(silent.engine);
    await vi.runAllTimersAsync();
    expect(await never).toBe(false);

    const endless = setup();
    const done = speak(endless.engine);
    await vi.advanceTimersByTimeAsync(0);
    endless.said()?.onstart?.({} as SpeechSynthesisEvent);
    await vi.runAllTimersAsync();
    expect(await done).toBe(true);
  });

  it('espera a las voces que se cargan tarde', async () => {
    const { engine, load } = setup([]);
    const able = engine.canSpeak({ text: 'a' });
    load([fakeVoice('es-ES')]);
    expect(await able).toBe(true);
  });

  it('sin voces o sin síntesis no puede hablar', async () => {
    vi.useFakeTimers();
    const able = setup([]).engine.canSpeak({ text: 'a' });
    await vi.runAllTimersAsync();
    expect(await able).toBe(false);
    expect(await createSpeechEngine(null).canSpeak({ text: 'a' })).toBe(false);
  });
});

describe('audio', () => {
  const capital: VoiceMessage = { text: 'a mayúscula', clips: ['keys.a', 'keys.uppercase'] };

  class FakeAudio extends EventTarget {
    src = '';
    volume = 1;
    playbackRate = 1;
    defaultPlaybackRate = 1;
    played: string[] = [];
    pause = vi.fn();
    play = vi.fn(async () => void this.played.push(this.src));
  }

  function setup(missing: string[] = [], manifest: unknown = undefined) {
    const audio = new FakeAudio();
    const files = { 'keys.a': 'keys/a.mp3', 'keys.uppercase': 'keys/uppercase.mp3' };
    const fetch = vi.fn(async (url: string) => {
      if (missing.some((name) => url.endsWith(name))) return new Response(null, { status: 404 });
      if (url.endsWith('.json')) return Response.json(manifest ?? { schemaVersion: 1, files });
      return new Response(url);
    });
    let count = 0;
    const engine = createAudioEngine({
      baseUrl: './audio/es/',
      fetch,
      createAudio: () => audio as unknown as HTMLAudioElement,
      createUrl: () => `blob:${++count}`,
    });
    return { engine, audio, fetch };
  }

  it('encadena los audios y los guarda para la próxima vez', async () => {
    const { engine, audio, fetch } = setup();
    expect(await engine.canSpeak(capital)).toBe(true);
    for (let turn = 0; turn < 2; turn++) {
      const done = engine.speak(capital, prosody, new AbortController().signal);
      await flush();
      audio.dispatchEvent(new Event('ended'));
      await flush();
      audio.dispatchEvent(new Event('ended'));
      expect(await done).toBe(true);
    }
    expect(audio.played).toEqual(['blob:1', 'blob:2', 'blob:1', 'blob:2']);
    expect(audio).toMatchObject({ playbackRate: 0.8, volume: 0.5 });
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('no puede si falta algún audio o el mensaje es un texto libre', async () => {
    const { engine } = setup([], { files: { 'keys.a': 'keys/a.mp3' } });
    expect(await engine.canSpeak(capital)).toBe(false);
    expect(await engine.canSpeak({ text: 'casa' })).toBe(false);
  });

  it('si un archivo no llega no empieza a sonar', async () => {
    const { engine, audio } = setup(['uppercase.mp3']);
    expect(await engine.speak(capital, prosody, new AbortController().signal)).toBe(false);
    expect(audio.play).not.toHaveBeenCalled();
  });

  it('sin manifest no hay audios', async () => {
    expect(await setup(['manifest.json']).engine.canSpeak(capital)).toBe(false);
  });

  it('al abortar se para; si el navegador lo bloquea, avisa', async () => {
    const { engine, audio } = setup();
    const controller = new AbortController();
    const cut = engine.speak(capital, prosody, controller.signal);
    await flush();
    controller.abort();
    expect(audio.pause).toHaveBeenCalledOnce();
    expect(await cut).toBe(false);

    audio.play.mockRejectedValueOnce(new Error('NotAllowedError'));
    expect(await engine.speak(capital, prosody, new AbortController().signal)).toBe(false);
  });

  it('el manifest solo admite rutas propias', () => {
    const files = { a: 'keys/a.mp3', b: 'https://x.es/b.mp3', c: '../c.mp3', d: 4 };
    expect([...parseManifest({ files })]).toEqual([['a', 'keys/a.mp3']]);
    expect(parseManifest(null).size).toBe(0);
  });
});
