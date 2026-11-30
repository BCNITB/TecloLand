import { createEngine } from './engine';
import { createMusic } from './music';

/** Notas de cada efecto: frecuencia inicial y final (Hz), comienzo y duración (s). */
const SOUNDS = {
  pop: [{ from: 620, to: 180, at: 0, length: 0.12 }],
  step: [{ from: 260, to: 520, at: 0, length: 0.14 }],
  catch: [{ from: 440, to: 330, at: 0, length: 0.12 }],
  spark: [
    { from: 880, to: 880, at: 0, length: 0.08 },
    { from: 1175, to: 1175, at: 0.07, length: 0.12 },
  ],
  /** Al fallar: suave y grave, nunca una bocina. */
  soft: [{ from: 300, to: 260, at: 0, length: 0.15 }],
  done: [
    { from: 523, to: 523, at: 0, length: 0.18 },
    { from: 659, to: 659, at: 0.16, length: 0.18 },
    { from: 784, to: 784, at: 0.32, length: 0.3 },
  ],
} as const;

/** Bajo, para no tapar la voz. */
const PEAK = 0.12;
/** Mientras habla la voz, lo que queda del volumen. */
const DUCK = { effects: 0.35, music: 0.2 } as const;
const FADE = 0.06; // s

export type SoundName = keyof typeof SOUNDS;

export interface SoundLevels {
  effectsOn: boolean;
  effects: number; // 0..1
  musicOn: boolean;
  music: number; // 0..1
}

interface SoundDeps {
  levels: () => SoundLevels;
  createContext: () => AudioContext;
}

interface Mixer {
  context: AudioContext;
  effects: GainNode;
  music: GainNode;
  player: ReturnType<typeof createMusic>;
}

/** Efectos y música sintetizados: ni archivos ni licencias. Sin audio disponible, calla. */
export function createSoundService({ levels, createContext }: SoundDeps) {
  let mixer: Mixer | null = null;
  let speaking = false;
  let playing = false;
  let engine: ReturnType<typeof createEngine> | null = null;

  function open(): Mixer {
    if (!mixer) {
      const context = createContext();
      const effects = context.createGain();
      const music = context.createGain();
      effects.connect(context.destination);
      music.connect(context.destination);
      // Empiezan en silencio: los ajustes ponen el volumen.
      effects.gain.setValueAtTime(0, 0);
      music.gain.setValueAtTime(0, 0);
      mixer = { context, effects, music, player: createMusic(context, music) };
    }
    if (mixer.context.state === 'suspended') mixer.context.resume().catch(() => undefined);
    return mixer;
  }

  function fade({ gain }: GainNode, value: number, context: AudioContext) {
    gain.cancelScheduledValues(context.currentTime);
    gain.setTargetAtTime(value, context.currentTime, FADE);
  }

  function mix({ context, effects, music }: Mixer) {
    const level = levels();
    const duck = speaking ? DUCK : { effects: 1, music: 1 };
    fade(effects, level.effects * duck.effects, context);
    fade(music, playing ? level.music * duck.music : 0, context);
  }

  return {
    /** Se llama al pulsar una tecla: ese gesto permite abrir el audio. */
    play(name: SoundName) {
      const level = levels();
      if (!level.effectsOn || level.effects === 0) return;
      try {
        const first = !mixer;
        const open_ = open();
        const { context, effects } = open_;
        // El primer efecto no espera al fundido.
        if (first) effects.gain.setValueAtTime(level.effects, context.currentTime);
        mix(open_);
        for (const { from, to, at, length } of SOUNDS[name]) {
          const start = context.currentTime + at;
          const tone = context.createOscillator();
          const gain = context.createGain();
          tone.frequency.setValueAtTime(from, start);
          tone.frequency.exponentialRampToValueAtTime(to, start + length);
          gain.gain.setValueAtTime(PEAK, start);
          gain.gain.exponentialRampToValueAtTime(0.001, start + length);
          tone.connect(gain).connect(effects);
          tone.start(start);
          tone.stop(start + length);
        }
      } catch {
        // El juego sigue igual sin sonido.
      }
    },
    /** Motor de los coches, de 0 a 1. No abre el audio: eso lo hace el primer efecto. */
    engine(speed: number) {
      if (!mixer || (speed === 0 && !engine)) return;
      const level = levels();
      const audible = level.effectsOn && level.effects > 0;
      try {
        engine ??= createEngine(mixer.context, mixer.effects);
        engine.set(audible ? speed : 0);
      } catch {
        // Igual que arriba.
      }
    },
    /** Música de fondo, si está en los ajustes. Parar la apaga con un fundido. */
    music(on: boolean) {
      const level = levels();
      playing = on && level.musicOn && level.music > 0;
      try {
        if (playing) open().player.start();
        else mixer?.player.stop();
        if (mixer) mix(mixer);
      } catch {
        // Igual que arriba.
      }
    },
    /** La voz manda: mientras habla, lo demás baja. */
    duck(voiceOn: boolean) {
      speaking = voiceOn;
      if (mixer) mix(mixer);
    },
  };
}
