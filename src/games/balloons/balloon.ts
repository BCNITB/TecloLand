import type { GameObjects, Scene } from 'phaser';
import { toColor } from '../shared/GameScene';
import type { GameLook } from '../types';
import { balloonKey } from './art';
import { BALLOON, shapeOf, type Slot } from './model';

/** Fondo de la letra, más grande que ella; más ancho con rótulos largos («espacio»). */
const PATCH = { size: 124, wide: 148, y: -4, pad: 16 } as const;
const SWAY = 4; // grados
const STRING_PX = 90;
const STRING_STEPS = 8;

export interface Balloon {
  body: GameObjects.Container;
  skin: GameObjects.Image | GameObjects.Ellipse;
  color: number;
  golden: boolean;
  /** Reloj al salir. */
  born: number;
  phase: number;
}

export interface BalloonSpec {
  key: string;
  index: number;
  golden: boolean;
  gold: string;
  slot: Slot;
  /** Escala de la letra dentro del globo. */
  letter: number;
  born: number;
}

/** Globo con la letra sobre un fondo de alto contraste, con el borde del color del dedo. */
export function createBalloon(
  scene: Scene,
  look: GameLook,
  text: GameObjects.Text,
  { key, index, golden, gold, slot, letter, born }: BalloonSpec,
): Balloon {
  const finger = look.piece(key).color;
  const color = golden ? gold : finger;
  const texture = balloonKey(shapeOf(index, golden), color);
  const skin = scene.textures.exists(texture)
    ? scene.add.image(0, 0, texture)
    : scene.add
        .ellipse(0, 0, BALLOON.width, BALLOON.height, toColor(color))
        .setStrokeStyle(4, toColor(look.line));
  const width = text.width * letter > PATCH.size - PATCH.pad ? PATCH.wide : PATCH.size;
  const patch = scene.add
    .ellipse(0, PATCH.y, width, PATCH.size, toColor(look.paper))
    .setStrokeStyle(6, toColor(finger));
  text.setPosition(0, PATCH.y).setScale(Math.min(letter, (width - PATCH.pad) / text.width));
  const body = scene.add.container(slot.x, slot.y, [skin, patch, text]).setScale(slot.scale);
  return { body, skin, color: toColor(color), golden, born, phase: index * 1.7 };
}

/** Se balancea el globo; la letra no gira. */
export function sway({ skin, phase }: Balloon, clock: number) {
  skin.setAngle(Math.sin(clock / 900 + phase) * SWAY);
}

/** Cuerda que ondula. */
export function drawString(pen: GameObjects.Graphics, { body, phase }: Balloon, clock: number) {
  const top = body.y + (BALLOON.height / 2) * body.scaleY - 4;
  pen.beginPath();
  pen.moveTo(body.x, top);
  for (let step = 1; step <= STRING_STEPS; step += 1) {
    const share = step / STRING_STEPS;
    const wave = Math.sin(clock / 400 + phase - share * 5) * 9 * share;
    pen.lineTo(body.x + wave * body.scaleX, top + STRING_PX * share * body.scaleY);
  }
  pen.strokePath();
}
