export type Quality = 'high' | 'low';

/** Partículas vivas a la vez. */
export const PARTICLES: Readonly<Record<Quality, number>> = { high: 150, low: 40 };

const FRAMES = 90;
const MIN_FPS = 40;
/** Un parón así es una pestaña oculta o una carga, no un equipo lento. */
const STALL_MS = 250;

/** Baja la calidad si la media cae de 40 imágenes por segundo. No vuelve a subir: así no oscila. */
export function createQuality() {
  let level: Quality = 'high';
  let frames = 0;
  let total = 0;

  return {
    get level(): Quality {
      return level;
    },
    /** Verdadero en el fotograma en que baja. */
    sample(delta: number): boolean {
      if (level === 'low' || delta > STALL_MS) return false;
      frames += 1;
      total += delta;
      if (frames < FRAMES) return false;
      const slow = total / frames > 1000 / MIN_FPS;
      frames = 0;
      total = 0;
      if (slow) level = 'low';
      return slow;
    },
  };
}
