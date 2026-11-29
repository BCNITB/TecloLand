import { Display, Math as PhaserMath, Scene, type GameObjects } from 'phaser';
import type { SessionEvent } from '../core/lessons';
import { elapse, labelSize } from './shared';
import type { GameOptions } from './types';

const BURST_MS = 400;
const BURST_PIECES = 8;

export const toColor = (hex: string) => Display.Color.HexStringToColor(hex).color;

/** Escena común: sigue a la sesión y tiene un reloj propio que se puede parar. */
export abstract class BaseScene extends Scene {
  paused = false;
  /** Milisegundos jugados, sin las pausas. */
  protected clock = 0;
  /** Milisegundos que lleva esperando la pieza de ahora. */
  protected waited = 0;
  private ready = false;

  constructor(protected readonly options: GameOptions) {
    super('game');
  }

  create() {
    this.ready = true;
    this.build();
  }

  override update(_time: number, delta: number) {
    if (this.paused) return;
    this.clock += delta;
    if (this.moves && this.options.timed && this.options.session.target) this.wait(delta);
    this.tick();
  }

  /** Lo ocurrido antes de estar lista lo recoge `build` de la propia sesión. */
  handle(event: SessionEvent) {
    if (!this.ready) return;
    if (event.type === 'hit') {
      this.waited = 0;
      this.hit();
    } else if (event.type === 'miss') this.miss();
  }

  protected abstract build(): void;
  protected abstract tick(): void;
  protected abstract hit(): void;
  /** Pieza que se mueve un poco al fallar. */
  protected abstract current(): GameObjects.Container | undefined;

  protected get moves(): boolean {
    return !this.options.look.reducedMotion;
  }

  /** Con tiempo: pasado el plazo, la pieza se va y vuelve. */
  protected wait(delta: number) {
    const { waited, expired } = elapse(this.waited, delta);
    this.waited = waited;
    if (expired) this.options.onescape();
  }

  protected label(text: string): GameObjects.Text {
    const { font, ink } = this.options.look;
    const style = { fontFamily: font, fontSize: labelSize(text), fontStyle: 'bold', color: ink };
    return this.add.text(0, 0, text, style).setOrigin(0.5);
  }

  /** Confeti pequeño que se aparta y se desvanece: sin destellos. */
  protected burst(x: number, y: number, color: number) {
    if (!this.moves) return;
    for (let index = 0; index < BURST_PIECES; index += 1) {
      const angle = (index / BURST_PIECES) * PhaserMath.PI2;
      const piece = this.add.star(x, y, 5, 8, 18, color);
      this.tweens.add({
        targets: piece,
        x: x + Math.cos(angle) * 140,
        y: y + Math.sin(angle) * 140,
        alpha: 0,
        duration: BURST_MS,
        ease: 'Quad.Out',
        onComplete: () => piece.destroy(),
      });
    }
  }

  private miss() {
    const body = this.current();
    if (!body || !this.moves) return;
    this.tweens.add({ targets: body, angle: { from: -6, to: 0 }, duration: 500, ease: 'Elastic.Out' });
  }
}
