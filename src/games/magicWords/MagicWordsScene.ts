import type { GameObjects } from 'phaser';
import { GameScene, toColor } from '../shared/GameScene';
import { spellOf, tileX, wordY } from './model';

const GROW_MS = 200;
const GAP = 12;
const STAR = 0xf2b705;

/** Cada acierto enciende una letra de la palabra con una estrella. */
export class MagicWordsScene extends GameScene {
  private word: GameObjects.Container | undefined;
  private tiles: GameObjects.Container[] = [];
  private at = 0;

  protected build() {
    this.write();
  }

  protected tick() {
    this.word?.setY(wordY(this.waited, !this.moves));
  }

  protected hit() {
    const x = this.current()?.x ?? 0;
    const y = this.word?.y ?? 0;
    this.write();
    this.particles.burst(x, y, [STAR]);
  }

  protected current() {
    return this.tiles[this.at];
  }

  /** Se dibuja de nuevo: así vale igual para una letra más que para otra palabra. */
  private write() {
    this.motion.stop(this.tiles);
    this.word?.destroy();
    this.word = undefined;
    this.tiles = [];
    const { target } = this.options.session;
    if (!target) return;
    const { letters, at } = spellOf(target);
    this.at = at;
    this.tiles = letters.map((letter, index) => this.addTile(letter, index, letters.length));
    this.word = this.add.container(0, 0, this.tiles);
    this.tick();
    const tile = this.current();
    if (tile) this.motion.to(tile, { scale: { from: 0.8, to: 1 } }, { ms: GROW_MS });
  }

  private addTile(letter: string, index: number, count: number): GameObjects.Container {
    const { look } = this.options;
    const { label, color } = look.piece(letter);
    const { x, width } = tileX(index, count);
    const size = width - GAP;
    const line = toColor(look.line);
    const card = this.add
      .rectangle(0, 0, size, 120, toColor(color))
      .setStrokeStyle(index === this.at ? 8 : 3, line)
      .setRounded(18);
    const text = this.label(label);
    text.setScale(Math.min(0.85, (size - GAP) / text.width));
    const tile = this.add.container(x, 0, [card, text]);
    if (index < this.at) tile.add(this.add.star(0, -95, 5, 14, 30, STAR).setStrokeStyle(3, line));
    return tile.setScale(index === this.at ? 1 : 0.8);
  }
}
