import type { GameObjects, Scene } from 'phaser';
import type { Juice } from '../shared/juice';
import { WORLD } from '../shared/layout';
import type { Motion } from '../shared/motion';
import { HELPER, helperKey } from './art';

/** Delante de las letras, para que caigan dentro. */
const DEPTH = 50;
const SCALES = [0.78, 0.89, 1] as const;
const RUN_MS = 180;
const START_X = 300;

export type Helper = ReturnType<typeof createHelper>;

/** Ayudante-cesta: corre a por la letra, rebota al atraparla y crece. */
export function createHelper(scene: Scene, motion: Motion, juice: Juice, first: number) {
  let stage = first;
  const size = () => SCALES[stage] ?? 1;
  const art: GameObjects.Image | GameObjects.Ellipse = scene.textures.exists(helperKey(stage))
    ? scene.add.image(0, 0, helperKey(stage))
    : scene.add.ellipse(0, 0, HELPER.width, HELPER.height / 2, 0xc98f4e);
  const skin = art.setOrigin(0.5, 1).setScale(size());
  const body = scene.add.container(START_X, WORLD.height - 4, [skin]).setDepth(DEPTH);

  return {
    get x() {
      return body.x;
    },
    /** Se estira mientras corre. */
    run(x: number) {
      motion.stop(body);
      motion.to(body, { x }, { ms: RUN_MS });
      if (motion.reduced) return;
      motion.stop(skin);
      const scale = size();
      motion.to(
        skin,
        {
          scaleX: { from: scale * 1.12, to: scale },
          scaleY: { from: scale * 0.9, to: scale },
          angle: { from: x < body.x ? -8 : 8, to: 0 },
        },
        { ms: RUN_MS },
      );
    },
    caught() {
      if (motion.reduced) return;
      motion.stop(skin);
      skin.setAngle(0);
      juice.squash(skin, size());
    },
    /** Verdadero si ha crecido. */
    grow(next: number): boolean {
      if (next === stage) return false;
      stage = next;
      if (skin.type === 'Image' && scene.textures.exists(helperKey(stage)))
        (skin as GameObjects.Image).setTexture(helperKey(stage));
      motion.stop(skin);
      skin.setAngle(0).setScale(size());
      if (motion.reduced) motion.to(skin, { alpha: 1 }, { ms: RUN_MS });
      return true;
    },
  };
}
