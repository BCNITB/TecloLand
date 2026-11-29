/** Notas de cada efecto: frecuencia inicial y final (Hz), comienzo y duración (s). */
const SOUNDS = {
  pop: [{ from: 620, to: 180, at: 0, length: 0.12 }],
  step: [{ from: 260, to: 520, at: 0, length: 0.14 }],
  catch: [{ from: 440, to: 330, at: 0, length: 0.12 }],
  spark: [
    { from: 880, to: 880, at: 0, length: 0.08 },
    { from: 1175, to: 1175, at: 0.07, length: 0.12 },
  ],
  done: [
    { from: 523, to: 523, at: 0, length: 0.18 },
    { from: 659, to: 659, at: 0.16, length: 0.18 },
    { from: 784, to: 784, at: 0.32, length: 0.3 },
  ],
} as const;

/** Bajo, para no tapar la voz. */
const PEAK = 0.12;

export type SoundName = keyof typeof SOUNDS;

interface SoundDeps {
  isOn: () => boolean;
  createContext: () => AudioContext;
}

/** Efectos sintetizados: ni archivos ni licencias. Sin audio disponible, calla. */
export function createSoundService({ isOn, createContext }: SoundDeps) {
  let context: AudioContext | null = null;

  return {
    /** Se llama al pulsar una tecla: ese gesto permite abrir el audio. */
    play(name: SoundName) {
      if (!isOn()) return;
      try {
        context ??= createContext();
        if (context.state === 'suspended') context.resume().catch(() => undefined);
        for (const { from, to, at, length } of SOUNDS[name]) {
          const start = context.currentTime + at;
          const tone = context.createOscillator();
          const gain = context.createGain();
          tone.frequency.setValueAtTime(from, start);
          tone.frequency.exponentialRampToValueAtTime(to, start + length);
          gain.gain.setValueAtTime(PEAK, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + length);
          tone.connect(gain).connect(context.destination);
          tone.start(start);
          tone.stop(start + length);
        }
      } catch {
        // El juego sigue igual sin sonido.
      }
    },
  };
}
