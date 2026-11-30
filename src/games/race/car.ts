import type { GameObjects, Scene } from 'phaser';
import { CAR, carKey, WHEEL_KEY, WHEELS, type Vehicle } from './cars';

const DEGREES_PER_PX = 180 / Math.PI / WHEELS.radius;

export interface Car {
  body: GameObjects.Container;
  /** Las ruedas giran lo que avanza. */
  roll(px: number): void;
}

interface CarSpec {
  x: number;
  y: number;
  scale: number;
  /** Color si el dibujo no cargó. */
  spare: number;
}

/** Coche apoyado en `y`. Si el dibujo no cargó, una caja con ruedas. */
export function createCar(scene: Scene, id: Vehicle, { x, y, scale, spare }: CarSpec): Car {
  const middle = -CAR.height / 2;
  const skin = scene.textures.exists(carKey(id))
    ? scene.add.image(0, middle, carKey(id))
    : scene.add.rectangle(0, middle, CAR.width, CAR.height * 0.6, spare);
  const wheels = WHEELS.x.map((left) => {
    const wheelX = left - CAR.width / 2;
    const wheelY = WHEELS.y - CAR.height;
    return scene.textures.exists(WHEEL_KEY)
      ? scene.add.image(wheelX, wheelY, WHEEL_KEY)
      : scene.add.circle(wheelX, wheelY, WHEELS.radius, spare);
  });
  return {
    body: scene.add.container(x, y, [skin, ...wheels]).setScale(scale),
    roll(px) {
      for (const wheel of wheels) wheel.angle += px * DEGREES_PER_PX;
    },
  };
}
