/** Melodía pentatónica lenta (Hz): sin tensión y sin final. */
const NOTES = [262, 330, 392, 523, 440, 392, 330, 294] as const;
const STEP = 0.7; // s entre notas
const LENGTH = 1.6; // s que dura cada una
const PEAK = 0.06;
const AHEAD = 1.5; // s programados por adelantado
const CHECK_MS = 500;

/** Música sintetizada: programa las notas poco antes de que suenen. */
export function createMusic(context: AudioContext, output: AudioNode) {
  let timer: ReturnType<typeof setInterval> | undefined;
  let index = 0;
  let next = 0;

  function note(frequency: number, start: number) {
    const tone = context.createOscillator();
    const gain = context.createGain();
    tone.type = 'triangle';
    tone.frequency.setValueAtTime(frequency, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.exponentialRampToValueAtTime(PEAK, start + 0.1);
    gain.gain.exponentialRampToValueAtTime(0.001, start + LENGTH);
    tone.connect(gain).connect(output);
    tone.start(start);
    tone.stop(start + LENGTH);
  }

  function schedule() {
    // Tras un parón no se recuperan las notas perdidas.
    next = Math.max(next, context.currentTime);
    for (; next < context.currentTime + AHEAD; next += STEP) {
      note(NOTES[index % NOTES.length] ?? NOTES[0], next);
      index += 1;
    }
  }

  return {
    start() {
      if (timer !== undefined) return;
      schedule();
      timer = setInterval(schedule, CHECK_MS);
    },
    stop() {
      clearInterval(timer);
      timer = undefined;
    },
  };
}
