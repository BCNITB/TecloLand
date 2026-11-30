import type { Scene } from 'phaser';
import { toColor } from '../shared/GameScene';
import type { GameLook } from '../types';
import { createCar } from './car';
import { CAR_X, rivalX, RIVALS } from './model';

/** De la calle más lejana a la más cercana. */
const LANES = [212, 238, 262] as const;
const RIVAL_SCALE = 0.75;
export const OWN_Y = 296;
const SURGE = 60; // px que se adelanta al correr
const FLAME = { x: -76, y: -22 } as const;

export interface FieldView {
  clock: number;
  /** De 0 a 1. */
  fast: number;
  turbo: boolean;
  progress: number;
  rivals: readonly number[];
}

/** Los cuatro coches, la estela y la llama del turbo. */
export function createField(scene: Scene, look: GameLook) {
  const moves = !look.reducedMotion;
  const spare = toColor(look.line);
  const rivals = RIVALS.map((id, index) => {
    const y = LANES[index] ?? LANES[0];
    return { y, car: createCar(scene, id, { x: CAR_X, y, scale: RIVAL_SCALE, spare }) };
  });
  const trail = scene.add.graphics();
  const own = createCar(scene, look.car, { x: CAR_X, y: OWN_Y, scale: 1, spare });
  const flame = scene.add.triangle(FLAME.x, FLAME.y, 30, 0, 0, 12, 30, 24, 0xffa726).setVisible(false);
  own.body.add(flame);

  return {
    own: own.body,
    roll(px: number) {
      own.roll(px);
      for (const { car } of rivals) car.roll(px * 1.1);
    },
    draw({ clock, fast, turbo, progress, rivals: places }: FieldView) {
      const { body } = own;
      body.x = CAR_X + (moves ? fast * SURGE : 0);
      body.y = OWN_Y + (moves ? Math.sin(clock / 22) * fast * 2 : 0);
      flame.setVisible(turbo).setScale(1 + Math.sin(clock / 60) * 0.15, 1);
      rivals.forEach(({ car, y }, index) => {
        const sway = moves ? Math.sin(clock / 500 + index * 2) * 4 : 0;
        car.body.setPosition(rivalX(places[index] ?? 0, progress) + sway, y);
      });
      trail.clear();
      if (!moves || fast < 0.1) return;
      trail.lineStyle(4, 0xffffff, Math.min(0.8, fast));
      for (const up of [12, 28, 44]) {
        const end = body.x - 70 - (up % 3) * 8;
        trail.lineBetween(end - fast * 180, OWN_Y - up, end, OWN_Y - up);
      }
    },
  };
}
