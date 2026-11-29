import { Scene } from 'phaser';
import type { SessionEvent } from '../core/lessons';
import type { GameOptions } from './types';

/** Escena común: sigue a la sesión y tiene un reloj propio que se puede parar. */
export abstract class BaseScene extends Scene {
  paused = false;
  /** Milisegundos jugados, sin las pausas. */
  protected clock = 0;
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
    this.tick(delta);
  }

  /** Lo ocurrido antes de estar lista lo recoge `build` de la propia sesión. */
  handle(event: SessionEvent) {
    if (!this.ready) return;
    if (event.type === 'hit') this.hit();
    else if (event.type === 'miss') this.miss();
  }

  protected abstract build(): void;
  protected abstract tick(delta: number): void;
  protected abstract hit(): void;
  protected abstract miss(): void;
}
