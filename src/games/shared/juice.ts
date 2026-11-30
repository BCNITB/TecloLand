import type { Cameras } from 'phaser';
import type { Body, Motion } from './motion';

/** Aro que late cada 1,2 s: muy por debajo de 3 destellos por segundo. */
const RING_MS = 600;

export type Juice = ReturnType<typeof createJuice>;

/** Efectos de respuesta. Con poco movimiento quedan en fundidos o en nada. */
export function createJuice(motion: Motion, camera: Cameras.Scene2D.Camera) {
  return {
    /** Aplastar y rebotar. */
    squash(target: Body, scale = 1) {
      motion.to(
        target,
        { scaleX: { from: scale * 1.2, to: scale }, scaleY: { from: scale * 0.8, to: scale } },
        { ms: 450, ease: 'Elastic.Out' },
      );
    },
    /** Temblor corto y pequeño. */
    shake() {
      if (!motion.reduced) camera.shake(120, 0.004);
    },
    zoom() {
      if (!motion.reduced) motion.to(camera, { zoom: { from: 1.03, to: 1 } }, { ms: 400 });
    },
    /** Señala la pieza que toca. */
    ring(target: Body) {
      motion.loop(target, { scale: 1.1 }, RING_MS);
    },
  };
}
