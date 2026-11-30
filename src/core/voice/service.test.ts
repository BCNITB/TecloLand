import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createVoiceService } from './service';
import type { Prosody, VoiceEngine, VoiceEvent, VoiceMessage } from './types';

beforeEach(() => void vi.useFakeTimers());
afterEach(() => void vi.useRealTimers());

const flush = () => vi.advanceTimersByTimeAsync(0);
const msg = (text: string): VoiceMessage => ({ text });

/** Motor que habla hasta que el test lo da por terminado. */
function fakeEngine(channel: VoiceEngine['channel'], able = true) {
  const spoken: string[] = [];
  const prosodies: Prosody[] = [];
  let end: (done: boolean) => void = () => undefined;
  const engine = {
    channel,
    canSpeak: vi.fn(async () => able),
    speak: (message: VoiceMessage, prosody: Prosody, signal: AbortSignal) => {
      spoken.push(message.text);
      prosodies.push(prosody);
      return new Promise<boolean>((resolve) => {
        end = resolve;
        signal.addEventListener('abort', () => resolve(false));
      });
    },
    unlock: vi.fn(),
  } satisfies VoiceEngine;
  return {
    engine,
    spoken,
    prosodies,
    finish: async (done = true) => {
      end(done);
      await flush();
    },
  };
}

function setup(...engines: VoiceEngine[]) {
  const state = { muted: false };
  const events: (VoiceEvent | null)[] = [];
  const voice = createVoiceService({
    engines,
    isMuted: () => state.muted,
    prosody: () => ({ rate: 0.8, volume: 0.5, pitch: 1 }),
  });
  voice.subscribe((event) => events.push(event));
  voice.unlock();
  return { voice, state, events, channels: () => events.map((event) => event?.channel ?? null) };
}

describe('cola', () => {
  it('dice los mensajes por orden, con la velocidad y el volumen elegidos', async () => {
    const speech = fakeEngine('speech');
    const { voice } = setup(speech.engine);
    const first = voice.say(msg('efe'));
    void voice.say(msg('jota'));
    await flush();
    expect(speech.spoken).toEqual(['efe']);
    await speech.finish();
    expect(await first).toBe(true);
    expect(speech.spoken).toEqual(['efe', 'jota']);
    expect(speech.prosodies[0]).toEqual({ rate: 0.8, volume: 0.5, pitch: 1 });
  });

  it('lo urgente corta lo actual y vacía la cola', async () => {
    const speech = fakeEngine('speech');
    const { voice } = setup(speech.engine);
    const cut = voice.say(msg('uno'));
    const dropped = voice.say(msg('dos'));
    await flush();
    void voice.say(msg('tres'), 'urgent');
    await flush();
    expect(await Promise.all([cut, dropped])).toEqual([false, false]);
    expect(speech.spoken).toEqual(['uno', 'tres']);
  });

  it('lo urgente también corta mientras el motor se prepara', async () => {
    const speech = fakeEngine('speech');
    const { voice } = setup(speech.engine);
    void voice.say(msg('uno'));
    void voice.say(msg('dos'), 'urgent');
    await flush();
    expect(speech.spoken).toEqual(['dos']);
  });

  it('lo poco importante se descarta si ya suena algo', async () => {
    const speech = fakeEngine('speech');
    const { voice } = setup(speech.engine);
    void voice.say(msg('uno'));
    expect(await voice.say(msg('dos'), 'low')).toBe(false);
    await flush();
    await speech.finish();
    void voice.say(msg('tres'), 'low');
    await flush();
    expect(speech.spoken).toEqual(['uno', 'tres']);
  });

  it('parar calla, vacía la cola y avisa', async () => {
    const speech = fakeEngine('speech');
    const { voice, events } = setup(speech.engine);
    const said = voice.say(msg('uno'));
    void voice.say(msg('dos'));
    await flush();
    voice.stop();
    await vi.runAllTimersAsync();
    expect(await said).toBe(false);
    expect(speech.spoken).toEqual(['uno']);
    expect(events.at(-1)).toBeNull();
  });
});

describe('repetición', () => {
  it('repite la última tecla, no el feedback', async () => {
    const speech = fakeEngine('speech');
    const { voice } = setup(speech.engine);
    void voice.say(msg('eñe'));
    await flush();
    void voice.say({ text: '¡Genial!', repeatable: false }, 'urgent');
    await flush();
    void voice.repeat();
    await flush();
    expect(speech.spoken).toEqual(['eñe', '¡Genial!', 'eñe']);
  });

  it('sin nada que repetir no hace nada', async () => {
    const { voice, events } = setup();
    expect(await voice.repeat()).toBe(false);
    expect(events).toEqual([]);
  });
});

describe('respaldo', () => {
  it('usa el audio si lo hay', async () => {
    const audio = fakeEngine('audio');
    const speech = fakeEngine('speech');
    const { voice, channels } = setup(audio.engine, speech.engine);
    void voice.say(msg('a'));
    await flush();
    await audio.finish();
    expect(channels()).toEqual(['audio']);
    expect(speech.spoken).toEqual([]);
  });

  it('pasa a la síntesis si no hay audio o falla', async () => {
    const audio = fakeEngine('audio');
    const speech = fakeEngine('speech');
    const { voice, channels } = setup(fakeEngine('audio', false).engine, audio.engine, speech.engine);
    void voice.say(msg('a'));
    await flush();
    await audio.finish(false);
    expect(channels()).toEqual(['audio', 'speech']);
  });

  it('sin voz o con un motor roto queda el texto un tiempo', async () => {
    const broken = fakeEngine('speech');
    broken.engine.canSpeak.mockRejectedValue(new Error('roto'));
    const { voice, events } = setup(broken.engine);
    const said = voice.say(msg('a'));
    await flush();
    expect(events).toMatchObject([{ text: 'a', channel: 'text' }]);
    await vi.runAllTimersAsync();
    expect(await said).toBe(true);
  });

  it('en silencio no usa ningún motor', async () => {
    const speech = fakeEngine('speech');
    const { voice, state, channels } = setup(speech.engine);
    state.muted = true;
    void voice.say(msg('a'));
    await flush();
    expect(channels()).toEqual(['text']);
    expect(speech.spoken).toEqual([]);
  });

  it('antes del primer gesto solo muestra el texto; después lo puede repetir', async () => {
    const speech = fakeEngine('speech');
    const voice = createVoiceService({
      engines: [speech.engine],
      isMuted: () => false,
      prosody: () => ({ rate: 1, volume: 1, pitch: 1 }),
    });
    void voice.say(msg('a'));
    await flush();
    expect(speech.spoken).toEqual([]);
    voice.unlock();
    voice.unlock();
    expect(speech.engine.unlock).toHaveBeenCalledOnce();
    void voice.repeat();
    await flush();
    expect(speech.spoken).toEqual(['a']);
  });
});

it('avisa de cuándo suena la voz, y no con solo texto', async () => {
  const speech = fakeEngine('speech');
  const { voice, state } = setup(speech.engine);
  const speaking: boolean[] = [];
  voice.subscribeSpeaking((value) => speaking.push(value));
  void voice.say(msg('uno'));
  await flush();
  expect(speaking).toEqual([true]);
  void voice.say(msg('dos'), 'urgent');
  await flush();
  await speech.finish();
  expect(speaking.at(-1)).toBe(false);
  const before = speaking.length;
  state.muted = true;
  void voice.say(msg('tres'));
  await flush();
  expect(speaking).toHaveLength(before);
});
