import type { Prosody, VoiceEngine, VoiceEvent, VoiceMessage, VoicePriority } from './types';

type Listener = (event: VoiceEvent | null) => void;

export interface VoiceService {
  /** Verdadero si se dijo entero; falso si se cortó o se descartó. */
  say(message: VoiceMessage, priority?: VoicePriority): Promise<boolean>;
  repeat(): Promise<boolean>;
  stop(): void;
  unlock(): void;
  /** Recibe cada mensaje al empezar y `null` al parar. */
  subscribe(fn: Listener): () => void;
  /** Verdadero mientras suena la voz (no con solo texto). */
  subscribeSpeaking(fn: (speaking: boolean) => void): () => void;
}

interface Deps {
  engines: readonly VoiceEngine[]; // por orden de preferencia
  isMuted: () => boolean;
  prosody: () => Prosody;
}

interface Job {
  message: VoiceMessage;
  controller: AbortController;
  resolve: (done: boolean) => void;
}

/** Sin voz, cada texto se queda un rato para poder leerlo o anunciarlo. */
function readingTime(text: string): number {
  return 1000 + text.length * 50;
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve) => {
    const timer = setTimeout(resolve, ms);
    signal.addEventListener('abort', () => {
      clearTimeout(timer);
      resolve();
    });
  });
}

export function createVoiceService({ engines, isMuted, prosody }: Deps): VoiceService {
  const listeners = new Set<Listener>();
  const speakingListeners = new Set<(speaking: boolean) => void>();
  let speaking = 0;
  let queue: Job[] = [];
  let current: Job | null = null;
  let last: VoiceMessage | null = null;
  let unlocked = false;
  let nextId = 1;

  function emit(event: VoiceEvent | null) {
    for (const fn of listeners) fn(event);
  }

  /** Al cortar, el mensaje nuevo puede empezar antes de que calle el viejo: por eso se cuentan. */
  function count(change: 1 | -1) {
    speaking += change;
    const edge = change === 1 ? 1 : 0;
    if (speaking === edge) for (const fn of speakingListeners) fn(speaking > 0);
  }

  function cancelAll() {
    const jobs = current ? [current, ...queue] : queue;
    queue = [];
    current = null;
    for (const job of jobs) {
      job.controller.abort();
      job.resolve(false);
    }
  }

  async function play({ message, controller: { signal } }: Job): Promise<boolean> {
    const { text, lang } = message;
    for (const engine of engines) {
      if (isMuted() || !unlocked) break;
      try {
        const able = await engine.canSpeak(message);
        if (signal.aborted) return false;
        if (!able) continue;
        emit({ id: nextId++, text, lang, channel: engine.channel });
        count(1);
        try {
          if (await engine.speak(message, prosody(), signal)) return !signal.aborted;
        } finally {
          count(-1);
        }
      } catch {
        // Un motor roto nunca bloquea la cola: se prueba el siguiente.
      }
      if (signal.aborted) return false;
    }
    emit({ id: nextId++, text, lang, channel: 'text' });
    await wait(readingTime(text), signal);
    return !signal.aborted;
  }

  async function pump() {
    if (current) return;
    const job = queue.shift();
    if (!job) return;
    current = job;
    job.resolve(await play(job));
    if (current === job) {
      current = null;
      void pump();
    }
  }

  function say(message: VoiceMessage, priority: VoicePriority = 'normal'): Promise<boolean> {
    if (priority === 'low' && (current || queue.length > 0)) return Promise.resolve(false);
    if (message.repeatable !== false) last = message;
    if (priority === 'urgent') cancelAll();
    return new Promise((resolve) => {
      queue.push({ message, controller: new AbortController(), resolve });
      void pump();
    });
  }

  return {
    say,
    repeat: () => (last ? say(last, 'urgent') : Promise.resolve(false)),
    stop() {
      cancelAll();
      emit(null);
    },
    unlock() {
      if (unlocked) return;
      unlocked = true;
      for (const engine of engines) engine.unlock();
    },
    subscribe(fn) {
      listeners.add(fn);
      return () => listeners.delete(fn);
    },
    subscribeSpeaking(fn) {
      speakingListeners.add(fn);
      return () => speakingListeners.delete(fn);
    },
  };
}
