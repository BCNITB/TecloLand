import type { GameObjects } from 'phaser';
import { BaseScene, toColor } from '../BaseScene';
import { balloonY, SLOTS } from './model';

const MOVE_MS = 250;

interface Balloon {
  body: GameObjects.Container;
  color: number;
}

export class BalloonsScene extends BaseScene {
  private balloons: Balloon[] = [];

  protected build() {
    for (const { key } of this.options.session.upcoming(SLOTS.length)) this.addBalloon(key);
    this.place();
  }

  protected tick() {
    this.place();
  }

  protected hit() {
    const popped = this.balloons.shift();
    if (popped) this.pop(popped);
    this.balloons.forEach(({ body }, index) => this.moveTo(body, index));
    const last = this.options.session.upcoming(SLOTS.length)[this.balloons.length];
    if (last) this.addBalloon(last.key);
    this.place();
  }

  protected current() {
    return this.balloons[0]?.body;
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
    const body = this.add
      .container(slot.x, 0, [string, knot, skin, shine, this.label(label)])
      .setScale(slot.scale);
    this.balloons.push({ body, color });
  }

  private place() {
    this.balloons.forEach(({ body }, index) => {
      body.y = balloonY(index, this.clock, this.waited, !this.moves);
    });
  }

  private moveTo(body: GameObjects.Container, index: number) {
    const slot = SLOTS[index];
    if (!slot) return;
    this.tweens.killTweensOf(body);
    body.setAngle(0);
    if (!this.moves) body.setPosition(slot.x, body.y).setScale(slot.scale);
    else this.tweens.add({ targets: body, x: slot.x, scale: slot.scale, duration: MOVE_MS });
  }

  private pop({ body, color }: Balloon) {
    const { x, y } = body;
    this.tweens.killTweensOf(body);
    body.destroy();
    this.burst(x, y, color);
  }
}
