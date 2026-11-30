import type { GameObjects, Scene } from 'phaser';
import { toColor } from '../shared/GameScene';
import type { GameLook } from '../types';
import { dropKey } from './art';
import { above, DROP, laneX, type Slot } from './model';

/** Fondo de la letra, más grande que ella; más ancho con rótulos largos («espacio»). */
const PATCH = { size: 116, big: 134, wide: 142, pad: 14 } as const;

export interface Drop {
  body: GameObjects.Container;
  color: number;
  /** De dónde viene y desde cuándo. */
  from: Slot;
  since: number;
  phase: number;
}

/** Letra que cae, sobre un fondo de alto contraste con el borde del color del dedo. */
export function createDrop(
  scene: Scene,
  look: GameLook,
  text: GameObjects.Text,
  spec: { key: string; index: number; slot: Slot; letter: number; since: number },
): Drop {
  const finger = look.piece(spec.key).color;
  const texture = dropKey(finger);
  const skin = scene.textures.exists(texture)
    ? scene.add.image(0, 0, texture)
    : scene.add.circle(0, 0, DROP / 2, toColor(finger)).setStrokeStyle(4, toColor(look.line));
  // Con objetos grandes, que no asome el rabo de la letra.
  const size = spec.letter > 1 ? PATCH.big : PATCH.size;
  const width = text.width * spec.letter > size - PATCH.pad ? PATCH.wide : size;
  const patch = scene.add.ellipse(0, 0, width, size, toColor(look.paper)).setStrokeStyle(6, toColor(finger));
  text.setScale(Math.min(spec.letter, (width - PATCH.pad) / text.width));
  const { y, scale } = spec.slot;
  const body = scene.add.container(laneX(spec.index), y, [skin, patch, text]).setScale(scale);
  return { body, color: toColor(finger), from: above(spec.slot), since: spec.since, phase: spec.index * 1.7 };
}
