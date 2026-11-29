import type { GameObjects } from 'phaser';
import { BaseScene, toColor } from '../BaseScene';
import { FINISH_X, friendAdvance, START_X, trackX } from './model';

const MOVE_MS = 300;
const CAR_Y = 150;
const FRIEND_Y = 285;
const SQUARE = 16;

/** Cada acierto mueve el coche; nadie pierde. */
export class RaceScene extends BaseScene {
  private car: GameObjects.Container | undefined;
  private hull: GameObjects.Rectangle | undefined;
  private cargo: GameObjects.Text | undefined;
  private friend: GameObjects.Container | undefined;
  private friendDone = false;

  protected build() {
    const line = toColor(this.options.look.line);
    this.add.rectangle(400, 222, 780, 6, line);
    this.add.rectangle(400, 312, 780, 6, line);
    this.addFinish(line);
    if (this.options.timed && this.moves) this.friend = this.addFriend(line);
    this.hull = this.add.rectangle(0, 0, 130, 110, line).setStrokeStyle(4, line).setRounded(24);
    const wheels = [-38, 38].map((x) => this.add.circle(x, 52, 18, line));
    this.car = this.add.container(this.carX(), CAR_Y, [this.hull, ...wheels]);
    this.paint();
  }

  protected tick() {
    this.friend?.setX(trackX(friendAdvance(this.clock, this.options.session.total)));
  }

  /** La tortuga no se va ni vuelve: llega y espera. */
  protected override wait() {
    if (this.friendDone || friendAdvance(this.clock, this.options.session.total) < 1) return;
    this.friendDone = true;
    this.options.onescape();
  }

  protected hit() {
    if (!this.car) return;
    const x = this.carX();
    this.tweens.killTweensOf(this.car);
    this.car.setAngle(0);
    if (this.moves) this.tweens.add({ targets: this.car, x, duration: MOVE_MS, ease: 'Quad.Out' });
    else this.car.x = x;
    this.paint();
  }

  protected current() {
    return this.car;
  }

  private carX(): number {
    const { target, total } = this.options.session;
    return trackX((target?.index ?? total) / total);
  }

  /** El coche lleva la letra que toca, con el color de su dedo. */
  private paint() {
    const { target } = this.options.session;
    this.cargo?.destroy();
    this.cargo = undefined;
    if (!target) return;
    const { label, color } = this.options.look.piece(target.key);
    this.hull?.setFillStyle(toColor(color));
    this.cargo = this.label(label).setScale(0.9);
    this.car?.add(this.cargo);
  }

  private addFinish(line: number) {
    for (let row = 0; row < 12; row += 1) {
      for (let column = 0; column < 3; column += 1) {
        const x = FINISH_X + 100 + column * SQUARE;
        const square = this.add.rectangle(x, 120 + row * SQUARE, SQUARE, SQUARE).setStrokeStyle(1, line);
        if ((row + column) % 2 === 0) square.setFillStyle(line);
      }
    }
  }

  private addFriend(line: number) {
    const green = 0x4c9a52;
    const legs = [-20, 20].map((x) => this.add.ellipse(x, 14, 16, 20, green));
    const head = this.add.circle(46, -4, 13, green);
    const shell = this.add.ellipse(0, -4, 76, 40, 0x8a6a3a).setStrokeStyle(3, line);
    return this.add.container(START_X, FRIEND_Y, [...legs, head, shell]);
  }
}
