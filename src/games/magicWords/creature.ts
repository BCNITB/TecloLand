import type { GameObjects, Scene } from 'phaser';
import type { CreatureId } from '../../core/rewards/creatures';
import type { Juice } from '../shared/juice';
import type { Motion } from '../shared/motion';
import { creatureLayers, ghostKey, layerKey } from './creatures';

/** Centro del banco de trabajo. */
export const BENCH = { x: 400, y: 206, scale: 0.88 } as const;
/** Estantería: las últimas criaturas hechas. */
const SHELF = { x: 48, gap: 72, y: 246, scale: 0.34, places: 4 } as const;
const POP_MS = 450;
const HOP_MS = 700;

export type Creature = ReturnType<typeof createCreature>;

/** Criatura por piezas: cada una salta a su sitio y la última le abre los ojos. */
export function createCreature(scene: Scene, motion: Motion, juice: Juice, id: CreatureId, shown: number) {
  const has = (key: string) => scene.textures.exists(key);
  const ghost = has(ghostKey(id)) ? [scene.add.image(0, 0, ghostKey(id))] : [];
  const layers = creatureLayers(id, '').flatMap(({ step }, index) => {
    const key = layerKey(id, index);
    return has(key) ? [{ step, image: scene.add.image(0, 0, key).setVisible(step < shown) }] : [];
  });
  const body: GameObjects.Container = scene.add
    .container(BENCH.x, BENCH.y, [...ghost, ...layers.map(({ image }) => image)])
    .setScale(BENCH.scale);

  return {
    body,
    /** Enseña las piezas que tocan; si no hay ninguna nueva, da un bote. */
    grow(next: number) {
      for (const { step, image } of layers) {
        if (step >= next || image.visible) continue;
        image.setVisible(true);
        motion.to(image, { scale: { from: 0.4, to: 1 } }, { ms: POP_MS, ease: 'Back.Out' });
      }
      motion.stop(body);
      juice.squash(body, BENCH.scale);
    },
    /** Terminada: salta a la estantería. */
    leave(place: number) {
      for (const image of ghost) image.setVisible(false);
      const x = SHELF.x + place * SHELF.gap;
      motion.stop(body);
      body.setScale(BENCH.scale);
      motion.to(body, { x, y: SHELF.y, scale: SHELF.scale }, { ms: HOP_MS, delay: 250, ease: 'Back.InOut' });
    },
    /** Ya en la estantería (al volver a dibujar). */
    settle(place: number) {
      for (const image of ghost) image.setVisible(false);
      body.setPosition(SHELF.x + place * SHELF.gap, SHELF.y).setScale(SHELF.scale);
    },
    /** En la estantería, viva. */
    dance(clock: number, joy: number) {
      const sway = Math.sin(clock / 500 + body.x);
      body.setAngle(sway * 4 + Math.sin(clock / 90) * joy * 8);
    },
    destroy() {
      motion.stop([body, ...layers.map(({ image }) => image)]);
      body.destroy();
    },
  };
}

/** Sitio de la estantería de la criatura número `index`. */
export const shelfPlace = (index: number) => index % SHELF.places;
export const SHELF_PLACES = SHELF.places;
