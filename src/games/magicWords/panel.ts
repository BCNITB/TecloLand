import type { GameObjects, Scene } from 'phaser';
import { toColor } from '../shared/GameScene';
import type { Motion } from '../shared/motion';
import type { GameLook } from '../types';
import { tileX } from './model';

const DEPTH = 200; // por encima de las partículas
const GAP = 10;
const HEIGHT = 92;
const GROW_MS = 200;
const STAR = 0xf2b705;

type Label = (text: string, color: string) => GameObjects.Text;

/** Palabra grande: lo escrito con estrella, la letra que toca con su color y un aro doble. */
export function createPanel(scene: Scene, look: GameLook, motion: Motion, label: Label) {
  let word: GameObjects.Container | undefined;
  let tile: GameObjects.Container | undefined;
  const line = toColor(look.line);
  const paper = toColor(look.paper);
  const height = HEIGHT * (1 + (look.objectScale - 1) * 0.4);

  function addTile(letter: string, index: number, count: number, at: number): GameObjects.Container {
    const piece = look.piece(letter);
    const { x, width } = tileX(index, count, look.objectScale);
    const size = width - GAP;
    const now = index === at;
    const card = (pad: number, stroke: number, color: number) =>
      scene.add
        .rectangle(0, 0, size - pad, height - pad, now ? toColor(piece.color) : paper)
        .setStrokeStyle(stroke, color)
        .setRounded(16);
    const text = label(piece.label, now ? look.ink : look.line);
    text.setScale(
      Math.min(0.8 * look.objectScale, (size - GAP * 2) / text.width, (height - GAP) / text.height),
    );
    const body = scene.add.container(x, 0, [card(0, now ? 8 : 3, line)]);
    if (now) body.add(card(10, 4, paper));
    body.add(text);
    if (index < at) body.add(scene.add.star(0, height / 2, 5, 8, 17, STAR).setStrokeStyle(3, line));
    return body.setScale(now ? 1 : 0.86);
  }

  return {
    get tile() {
      return tile;
    },
    /** Se dibuja de nuevo: así vale igual para una letra más que para otra palabra. */
    show(letters: readonly string[], at: number) {
      if (tile) motion.stop(tile);
      word?.destroy();
      const tiles = letters.map((letter, index) => addTile(letter, index, letters.length, at));
      word = scene.add.container(0, 0, tiles).setDepth(DEPTH);
      tile = tiles[at];
      if (tile) motion.to(tile, { scale: { from: 0.86, to: 1 } }, { ms: GROW_MS });
    },
    hide() {
      if (tile) motion.stop(tile);
      word?.destroy();
      word = undefined;
      tile = undefined;
    },
    place(y: number) {
      word?.setY(y);
    },
  };
}
