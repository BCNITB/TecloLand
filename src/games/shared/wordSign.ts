import type { GameObjects, Scene } from 'phaser';
import type { SessionTarget } from '../../core/lessons';
import { toColor } from './GameScene';
import type { GameLook } from '../types';
import { wordAt } from './word';

const SIZE = 34;
const PAD = 48;

export interface SignPlace {
  x: number;
  y: number;
  maxWidth: number;
}

/** Cartel con la palabra: lo escrito, la letra que toca (subrayada) y lo que falta. */
export function createWordSign(scene: Scene, look: GameLook, place: SignPlace) {
  let sign: GameObjects.Container | undefined;

  return {
    show(target: SessionTarget | null) {
      sign?.destroy();
      sign = undefined;
      const word = target && wordAt(target);
      if (!word) return;
      const write = (text: string, fontStyle = 'normal') =>
        scene.add
          .text(0, 0, text, { fontFamily: look.font, fontSize: SIZE, fontStyle, color: look.line })
          .setOrigin(0, 0.5);
      const key = write(word.key, 'bold');
      const parts = [write(word.before), key, write(word.after)];
      const total = parts.reduce((sum, { width }) => sum + width, 0);
      let x = -total / 2;
      for (const part of parts) {
        part.x = x;
        x += part.width;
      }
      const line = toColor(look.line);
      const back = scene.add
        .rectangle(0, 0, total + PAD, SIZE * 1.6, toColor(look.paper))
        .setStrokeStyle(4, line)
        .setRounded(18);
      const under = scene.add.rectangle(key.x, SIZE * 0.55, key.width, 5, line).setOrigin(0, 0.5);
      const scale = Math.min(look.objectScale, place.maxWidth / (total + PAD));
      sign = scene.add.container(place.x, place.y, [back, ...parts, under]).setScale(scale);
    },
  };
}
