import type { Scene } from 'phaser';
import { toColor } from '../shared/GameScene';
import { WORLD } from '../shared/layout';
import { createParallax } from '../shared/parallax';
import { creatureKey } from './art';
import { LAYER_HEIGHT, type ThemeColors } from './layers';

const DRIFT = 10; // px/s
const JOY_MS = 900;
/** Margen por el que una criatura sale antes de volver a entrar. */
const OUT = 70;

const CREATURES = [
  { x: 40, y: 236, speed: 12 },
  { x: 470, y: 206, speed: 22 },
] as const;

/** Fondo por capas y criaturas que pasean. Con poco movimiento, todo quieto. */
export function createScenery(scene: Scene, colors: ThemeColors, reduced: boolean) {
  const { width, height } = WORLD;
  let joy = 0;

  scene.add.rectangle(0, 0, width, height, toColor(colors.sky)).setOrigin(0);
  const ground = { y: height - LAYER_HEIGHT, height: LAYER_HEIGHT };
  const sky = [{ texture: 'catch-drift', speed: 1, y: 0, height: LAYER_HEIGHT, optional: true }];
  const drift = createParallax(scene, sky, width, reduced);
  const land = createParallax(
    scene,
    [
      { texture: 'catch-far', speed: 0.05, ...ground, optional: true },
      { texture: 'catch-near', speed: 0.12, ...ground },
    ],
    width,
    reduced,
  );
  const creatures = CREATURES.flatMap((spot, index) =>
    scene.textures.exists(creatureKey(index))
      ? [{ ...spot, body: scene.add.image(spot.x, spot.y, creatureKey(index)).setScale(0.75) }]
      : [],
  );

  return {
    /** `px`: lo que se ha movido el ayudante; el fondo lo sigue un poco. */
    update(clock: number, delta: number, px: number) {
      if (reduced) return;
      drift.advance((DRIFT * delta) / 1000);
      land.advance(px);
      joy = Math.max(0, joy - delta / JOY_MS);
      for (const { body, y, speed } of creatures) {
        body.x += (speed * delta) / 1000;
        if (body.x > width + OUT) body.x = -OUT;
        body.y = y + Math.sin(clock / 700 + y) * 5 - Math.abs(Math.sin(clock / 150)) * joy * 18;
      }
    },
    /** Las criaturas saltan. */
    cheer() {
      joy = 1;
    },
    simplify() {
      drift.simplify();
      land.simplify();
      creatures.at(-1)?.body.setVisible(false);
    },
  };
}
