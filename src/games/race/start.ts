import type { createLights } from './hud';
import { lightsAt } from './model';

const GREEN_MS = 1500;

/** Salida: empieza al acabar la explicación, y quien pulsa antes sale ya (no hay salida nula). */
export function createStart(lights: ReturnType<typeof createLights>, reduced: boolean, running: boolean) {
  let from: number | null = null;
  let greenAt: number | null = running ? 0 : null;
  // Con poco movimiento el semáforo no cambia solo: la cuenta la lleva la voz.
  lights.show(reduced || running ? 0 : 3);
  if (running) lights.hide();

  return {
    get green() {
      return greenAt !== null;
    },
    update(clock: number, asked: boolean) {
      if (greenAt !== null) {
        if (clock - greenAt > GREEN_MS) lights.hide();
        return;
      }
      if (!asked) return;
      from ??= clock;
      const left = lightsAt(clock - from);
      lights.show(left);
      if (left === 0) greenAt = clock;
    },
    /** Primer acierto. */
    now(clock: number) {
      greenAt ??= clock;
      lights.show(0);
      if (reduced) lights.hide();
    },
  };
}
