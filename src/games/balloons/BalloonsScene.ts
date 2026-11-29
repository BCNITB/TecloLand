import { Display, Math as PhaserMath, type GameObjects } from 'phaser';
import { BaseScene } from '../BaseScene';
import { balloonY, labelSize, rise, SLOTS } from './model';

const MOVE_MS = 250;
const POP_MS = 400;
const PIECES = 8;

interface Balloon {
  body: GameObjects.Container;
  color: number;
}

const toColor = (hex: string) => Display.Color.HexStringToColor(hex).color;

export class BalloonsScene extends BaseScene {
  private balloons: Balloon[] = [];
  private risen = 0;

  protected build() {
    for (const { key } of this.options.session.upcoming(SLOTS.length)) this.addBalloon(key);
    this.place();
  }

  protected tick(delta: number) {
    const { timed, look, onescape } = this.options;
    if (timed && !look.reducedMotion && this.balloons.length > 0) {
      const { risen, escaped } = rise(this.risen, delta);
      this.risen = risen;
      if (escaped) onescape();
    }
    this.place();
  }

  protected hit() {
    const popped = this.balloons.shift();
    if (popped) this.pop(popped);
    this.risen = 0;
    this.balloons.forEach(({ body }, index) => this.moveTo(body, index));
    const last = this.options.session.upcoming(SLOTS.length)[this.balloons.length];
    if (last) this.addBalloon(last.key);
    this.place();
  }

  protected miss() {
    const body = this.balloons[0]?.body;
    if (!body || this.options.look.reducedMotion) return;
    this.tweens.add({ targets: body, angle: { from: -6, to: 0 }, duration: 500, ease: 'Elastic.Out' });
  }

  private addBalloon(key: string) {
    const { look } = this.options;
    const slot = SLOTS[this.balloons.length];
    if (!slot) return;
    const { label, color: hex } = look.piece(key);
    const color = toColor(hex);
    const line = toColor(look.line);
    const string = this.add.rectangle(0, 115, 4, 70, line).setOrigin(0.5, 0);
    const knot = this.add.triangle(0, 110, 0, 24, 12, 0, 24, 24, color);
    const skin = this.add.ellipse(0, 0, 170, 210, color).setStrokeStyle(4, line);
    const shine = this.add.ellipse(-45, -60, 26, 44, 0xffffff, 0.35).setAngle(25);
    const text = this.add
      .text(0, 0, label, {
        fontFamily: look.font,
        fontSize: labelSize(label),
        fontStyle: 'bold',
        color: look.ink,
      })
      .setOrigin(0.5);
    const body = this.add.container(slot.x, 0, [string, knot, skin, shine, text]).setScale(slot.scale);
    this.balloons.push({ body, color });
  }

  private place() {
    const { reducedMotion } = this.options.look;
    this.balloons.forEach(({ body }, index) => {
      body.y = balloonY(index, this.clock, this.risen, reducedMotion);
    });
  }

  private moveTo(body: GameObjects.Container, index: number) {
    const slot = SLOTS[index];
    if (!slot) return;
    this.tweens.killTweensOf(body);
    body.setAngle(0);
    if (this.options.look.reducedMotion) body.setPosition(slot.x, body.y).setScale(slot.scale);
    else this.tweens.add({ targets: body, x: slot.x, scale: slot.scale, duration: MOVE_MS });
  }

  /** Confeti pequeño que se aparta y se desvanece: sin destellos. */
  private pop({ body, color }: Balloon) {
    const { x, y } = body;
    this.tweens.killTweensOf(body);
    body.destroy();
    if (this.options.look.reducedMotion) return;
    for (let index = 0; index < PIECES; index += 1) {
      const angle = (index / PIECES) * PhaserMath.PI2;
      const piece = this.add.star(x, y, 5, 8, 18, color);
      this.tweens.add({
        targets: piece,
        x: x + Math.cos(angle) * 140,
        y: y + Math.sin(angle) * 140,
        alpha: 0,
        duration: POP_MS,
        ease: 'Quad.Out',
        onComplete: () => piece.destroy(),
      });
    }
  }
}
