import type { GameObjects, Scene } from 'phaser';
import { WORLD } from '../shared/layout';
import type { Motion } from '../shared/motion';
import { createParallax } from '../shared/parallax';

const WIND = 14; // px/s
const STARTLE_MS = 1200;

const BIRDS = [
  { x: 330, y: 40, speed: 26, size: 0.7 },
  { x: 560, y: 72, speed: 34, size: 0.5 },
] as const;
const BUTTERFLIES = [
  { x: 320, y: 262, range: 26, size: 0.8 },
  { x: 610, y: 240, range: 18, size: 0.65 },
] as const;

export type Sky = ReturnType<typeof createSky>;

/** Fondo: nubes, sol, pájaros y mariposas. Con poco movimiento, todo quieto. */
export function createSky(scene: Scene, motion: Motion, color: number) {
  const { width, height } = WORLD;
  const { reduced } = motion;
  let startled = 0;
  let simple = false;

  const image = (key: string, x: number, y: number): GameObjects.Image | undefined =>
    scene.textures.exists(key) ? scene.add.image(x, y, key) : undefined;

  scene.add.rectangle(0, 0, width, height, color).setOrigin(0);
  const sun = image('sun', 735, 64);
  if (sun) motion.loop(sun, { angle: 12 }, 2600);
  const parallax = createParallax(
    scene,
    [
      { texture: 'clouds-far', speed: 0.4, y: 0, height: 180, optional: true },
      { texture: 'clouds-near', speed: 1, y: 0, height: 220 },
    ],
    width,
    reduced,
  );

  image('meadow', 0, 220)?.setOrigin(0);

  const birds = BIRDS.map((spot) => {
    const body = image('bird', 0, 0);
    const wing = image('wing', -2, -4)?.setOrigin(0.15, 0.1);
    const parts = [body, wing].filter((part) => part !== undefined);
    return { ...spot, wing, all: scene.add.container(spot.x, spot.y, parts).setScale(spot.size) };
  });
  const butterflies = BUTTERFLIES.flatMap((spot) => {
    const body = image('butterfly', spot.x, spot.y)?.setScale(spot.size);
    return body ? [{ ...spot, body }] : [];
  });

  return {
    update(clock: number, delta: number) {
      if (reduced) return;
      startled = Math.max(0, startled - delta / STARTLE_MS);
      parallax.advance((WIND * delta) / 1000);
      for (const { all, wing, y, speed } of birds) {
        all.x += (speed * (1 + startled * 3) * delta) / 1000;
        if (all.x > width + 60) all.x = -60;
        all.y = y - startled * 18 + Math.sin(clock / 700 + y) * 5;
        wing?.setScale(1, Math.sin(clock / 180));
      }
      if (simple) return;
      for (const { body, x, y, range, size } of butterflies) {
        body.x = x + Math.sin(clock / 1300 + x) * range;
        body.y = y + Math.sin(clock / 800 + x) * 10 - startled * 40;
        body.scaleX = size * (0.65 + 0.35 * Math.sin(clock / 160));
      }
    },
    /** Un globo ha estallado cerca: se espabilan un momento. */
    startle() {
      startled = 1;
    },
    simplify() {
      simple = true;
      parallax.simplify();
      for (const { body } of butterflies) body.setVisible(false);
    },
  };
}
