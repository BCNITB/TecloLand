import type { GameObjects } from 'phaser';
import { GameScene, toColor } from '../shared/GameScene';
import { WORLD } from '../shared/layout';
import { createMascot, mascotAssets, type Mascot } from '../shared/mascot';
import { createParallax, type Parallax } from '../shared/parallax';
import { demoAssets } from './art';

const PILL = { x: 290, y: 140 };
const MASCOT = { x: 640, y: 300 };
const STREAK = 5;
const DRIFT = 20; // px/s
const IMPULSE = 220;

/** Muestra todas las piezas comunes; no es un juego del menú. */
export class DemoScene extends GameScene {
  private parallax: Parallax | undefined;
  private mascot: Mascot | undefined;
  private letter: GameObjects.Container | undefined;
  private ring: GameObjects.Arc | undefined;
  private speed = 0;
  private streak = 0;

  protected override assets() {
    const { look } = this.options;
    return [...demoAssets(look.palette), ...mascotAssets(look)];
  }

  protected build() {
    const { look } = this.options;
    const { width, height } = WORLD;
    this.add.rectangle(0, 0, width, height, toColor(look.palette.sky)).setOrigin(0);
    this.parallax = createParallax(
      this,
      [
        { texture: 'clouds', speed: 0.2, y: 0, height: 180, optional: true },
        { texture: 'far', speed: 0.35, y: 64, height: 256 },
        { texture: 'mid', speed: 0.6, y: 84, height: 256, optional: true },
        { texture: 'near', speed: 1, y: 70, height: 256 },
      ],
      width,
      !this.moves,
    );
    this.mascot = createMascot(this, this.motion, MASCOT.x, MASCOT.y, 0.9 * look.objectScale);
    this.ring = this.add.circle(PILL.x, PILL.y, 105 * look.objectScale).setStrokeStyle(6, toColor(look.line));
    this.juice.ring(this.ring);
    this.deal();
  }

  protected tick(delta: number) {
    this.speed *= 0.5 ** (delta / 400);
    this.parallax?.advance(((DRIFT + this.speed * this.difficulty.speed) * delta) / 1000);
    this.mascot?.update(delta);
  }

  protected hit() {
    const colors = this.options.look.palette.sparks.map(toColor);
    this.streak += 1;
    this.speed += IMPULSE;
    this.particles.burst(PILL.x, PILL.y, colors);
    if (this.streak % STREAK === 0) {
      this.particles.confetti(WORLD.width, WORLD.height, colors);
      this.juice.zoom();
      this.mascot?.react('surprise');
    } else this.mascot?.react('celebrate');
    this.deal();
    if (this.letter) this.juice.squash(this.letter, this.options.look.objectScale);
  }

  protected override miss() {
    super.miss();
    this.streak = 0;
    this.juice.shake();
    this.mascot?.react('encourage');
  }

  protected current() {
    return this.letter;
  }

  protected override simplify() {
    super.simplify();
    this.parallax?.simplify();
  }

  private deal() {
    if (this.letter) this.motion.stop(this.letter);
    this.letter?.destroy();
    const { target } = this.options.session;
    this.ring?.setVisible(target !== null);
    this.letter = target ? this.pill(target.key).setPosition(PILL.x, PILL.y) : undefined;
  }
}
