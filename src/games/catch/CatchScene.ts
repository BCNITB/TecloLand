import type { GameObjects } from 'phaser';
import type { SessionTarget } from '../../core/lessons';
import { BaseScene, toColor } from '../BaseScene';
import { BASKET_Y, columnX, letterY, NEXT_Y } from './model';

const CATCH_MS = 250;
const BASKET_MS = 250;
const NEXT_SCALE = 0.5;

/** Las letras caen; la cesta se pone debajo de la que toca. */
export class CatchScene extends BaseScene {
  private letter: GameObjects.Container | undefined;
  private next: GameObjects.Container | undefined;
  private basket: GameObjects.Container | undefined;

  protected build() {
    const line = toColor(this.options.look.line);
    const bowl = this.add.ellipse(0, 0, 190, 70, 0xb9803f).setStrokeStyle(4, line);
    const rim = this.add.rectangle(0, -24, 200, 18, 0xd9a866).setStrokeStyle(4, line);
    this.basket = this.add.container(0, BASKET_Y, [bowl, rim]);
    this.deal();
    this.basket.x = this.letter?.x ?? columnX(0);
  }

  protected tick() {
    this.letter?.setY(letterY(this.clock, this.waited, !this.moves));
  }

  protected hit() {
    const caught = this.letter;
    this.next?.destroy();
    this.deal();
    if (caught) this.drop(caught);
    if (!this.letter || !this.basket) return;
    const { x } = this.letter;
    this.tweens.killTweensOf(this.basket);
    if (this.moves) this.tweens.add({ targets: this.basket, x, delay: CATCH_MS, duration: BASKET_MS });
    else this.basket.x = x;
  }

  protected current() {
    return this.letter;
  }

  /** Dibuja la letra que toca y, pequeña y arriba, la siguiente. */
  private deal() {
    const [target, after] = this.options.session.upcoming(2);
    this.letter = target && this.addLetter(target);
    this.next = after && this.addLetter(after).setScale(NEXT_SCALE).setY(NEXT_Y);
    this.tick();
  }

  private addLetter({ key, index }: SessionTarget): GameObjects.Container {
    const { look } = this.options;
    const { label, color } = look.piece(key);
    const disc = this.add.circle(0, 0, 62, toColor(color)).setStrokeStyle(4, toColor(look.line));
    return this.add.container(columnX(index), 0, [disc, this.label(label).setScale(0.85)]);
  }

  private drop(caught: GameObjects.Container) {
    this.tweens.killTweensOf(caught);
    if (!this.moves) {
      caught.destroy();
      return;
    }
    this.tweens.add({
      targets: caught,
      y: BASKET_Y - 20,
      scale: 0.3,
      alpha: 0,
      duration: CATCH_MS,
      ease: 'Quad.In',
      onComplete: () => caught.destroy(),
    });
  }
}
