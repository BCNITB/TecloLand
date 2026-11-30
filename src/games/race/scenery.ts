import type { Scene } from 'phaser';
import { toColor } from '../shared/GameScene';
import { WORLD } from '../shared/layout';
import { createParallax } from '../shared/parallax';
import type { GameLook } from '../types';
import { FANS, FLAG, LAYER_HEIGHT, ROAD_HEIGHT } from './art';

export const ROAD_Y = WORLD.height - ROAD_HEIGHT;
const CROWD = 8;
const CROWD_STEP = 150;
const CROWD_SPEED = 0.9;
const CHEER_MS = 900;

export type Scenery = ReturnType<typeof createScenery>;

/** Montañas, ciudad, árboles, público, carretera y meta. Con poco movimiento, todo quieto. */
export function createScenery(scene: Scene, look: GameLook) {
  const { width, height } = WORLD;
  const reduced = look.reducedMotion;
  let cheer = 0;

  scene.add.rectangle(0, 0, width, height, toColor(look.palette.sky)).setOrigin(0);
  const layer = { y: ROAD_Y - LAYER_HEIGHT, height: LAYER_HEIGHT };
  const parallax = createParallax(
    scene,
    [
      { texture: 'race-mountains', speed: 0.1, ...layer, optional: true },
      { texture: 'race-city', speed: 0.3, ...layer, optional: true },
      { texture: 'race-trees', speed: 0.7, ...layer },
      { texture: 'race-road', speed: 1, y: ROAD_Y, height: ROAD_HEIGHT },
    ],
    width,
    reduced,
  );
  const crowd = Array.from({ length: CROWD }, (_, index) => ({
    texture: `race-fan-${index % FANS}`,
    x: 30 + index * CROWD_STEP,
    phase: index * 1.3,
  }))
    .filter(({ texture }) => scene.textures.exists(texture))
    .map(({ texture, x, phase }) => ({
      phase,
      body: scene.add.image(x, ROAD_Y, texture).setOrigin(0.5, 1),
    }));
  const finish = scene.textures.exists('race-finish')
    ? scene.add.image(0, ROAD_Y, 'race-finish').setOrigin(0.5, 0)
    : undefined;

  return {
    update(clock: number, delta: number, px: number) {
      if (reduced) return;
      parallax.advance(px);
      cheer = Math.max(0, cheer - delta / CHEER_MS);
      for (const { body, phase } of crowd) {
        body.x -= px * CROWD_SPEED;
        if (body.x < -CROWD_STEP / 2) body.x += CROWD * CROWD_STEP;
        body.y = ROAD_Y - Math.abs(Math.sin(clock / 260 + phase)) * (2 + cheer * 14);
      }
    },
    /** El público salta. */
    applaud() {
      cheer = 1;
    },
    placeFinish(x: number) {
      finish?.setX(x).setVisible(x < width + FLAG.width);
    },
    simplify() {
      parallax.simplify();
      crowd.forEach(({ body }, index) => body.setVisible(index % 2 === 0));
    },
  };
}
