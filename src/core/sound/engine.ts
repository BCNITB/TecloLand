const PEAK = 0.035; // muy por debajo de los efectos
const LOW = 70; // Hz
const HIGH = 190;
const SMOOTH = 0.08; // s
const IDLE = 0.04;

/** Motor: un zumbido suave cuyo tono sube con la velocidad. Parado, calla. */
export function createEngine(context: AudioContext, output: AudioNode) {
  const gain = context.createGain();
  gain.gain.setValueAtTime(0, 0);
  gain.connect(output);
  const tone = context.createOscillator();
  tone.type = 'triangle';
  tone.frequency.setValueAtTime(LOW, 0);
  tone.connect(gain);
  tone.start(context.currentTime);

  return {
    /** De 0 a 1. */
    set(speed: number) {
      const now = context.currentTime;
      gain.gain.setTargetAtTime(speed > IDLE ? PEAK : 0, now, SMOOTH);
      tone.frequency.setTargetAtTime(LOW + (HIGH - LOW) * Math.min(1, speed), now, SMOOTH);
    },
  };
}
