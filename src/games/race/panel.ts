import type { GameObjects } from 'phaser';
import { toColor, type GameScene } from '../shared/GameScene';
import type { Juice } from '../shared/juice';
import type { GameLook } from '../types';
import { ROAD_Y } from './scenery';

export const PANEL_X = 400;
const RING_DEPTH = 199; // justo debajo de la pastilla

/** Cartel de la carretera: los postes y el aro doble que late alrededor de la letra. */
export function createPanel(scene: GameScene, look: GameLook, juice: Juice) {
  const x = PANEL_X;
  const scale = look.objectScale;
  // Más abajo cuanto más grande: que quepa el aro.
  const y = 98 + (scale - 1) * 34;
  for (const side of [-1, 1]) {
    scene.add.rectangle(x + side * 48 * scale, y, 10, ROAD_Y - y + 4, toColor(look.line)).setOrigin(0.5, 0);
  }
  const ring = scene.add.container(x, y).setDepth(RING_DEPTH);
  juice.ring(ring);

  return {
    y,
    /** Rodea la letra nueva; sin letra, se quita. */
    frame(letter: GameObjects.Container | undefined) {
      ring.removeAll(true);
      if (!letter) return;
      const { width, height } = letter.getBounds();
      const strokes = [
        [12, look.line],
        [6, look.paper],
      ] as const;
      for (const [stroke, color] of strokes) {
        const frame = scene.add
          .rectangle(0, 0, width + 14, height + 14)
          .setStrokeStyle(stroke, toColor(color))
          .setRounded(46 * scale);
        ring.add(frame);
      }
    },
  };
}
