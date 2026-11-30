import { Display, Scene, type GameObjects } from 'phaser';
import type { SessionEvent } from '../../core/lessons';
import type { GameOptions, GameStats } from '../types';
import { loadSvgs, type SvgAsset } from './assets';
import { createDifficulty, type Difficulty } from './difficulty';
import { createJuice, type Juice } from './juice';
import { elapse, labelSize } from './layout';
import { createMotion, type Motion } from './motion';
import { createParticles, type Particles } from './particles';
import { createQuality, PARTICLES } from './quality';

/** Por encima de las partículas: la letra se lee siempre. */
const PILL_DEPTH = 200;

export const toColor = (hex: string) => Display.Color.HexStringToColor(hex).color;

/** Escena común: sigue a la sesión y tiene un reloj propio que se puede parar. */
export abstract class GameScene extends Scene {
  /** Milisegundos jugados, sin las pausas. */
  protected clock = 0;
  /** Milisegundos que lleva esperando la pieza de ahora. */
  protected waited = 0;
  protected motion!: Motion;
  protected particles!: Particles;
  protected juice!: Juice;
  protected readonly difficulty: Difficulty;
  private readonly quality = createQuality();
  private ready = false;
  private closed = false;
  private paused = false;
  private lastHit = 0;

  constructor(protected readonly options: GameOptions) {
    super('game');
    this.difficulty = createDifficulty(options.age);
  }

  create() {
    this.motion = createMotion(this.tweens, !this.moves);
    this.particles = createParticles(this, !this.moves);
    this.juice = createJuice(this.motion, this.cameras.main);
    const assets = this.assets();
    if (assets.length === 0) this.start();
    else {
      void loadSvgs(this.textures, assets).then(() => {
        if (!this.closed) this.start();
      });
    }
  }

  override update(_time: number, delta: number) {
    if (!this.ready || this.paused) return;
    if (this.quality.sample(this.game.loop.rawDelta)) this.simplify();
    this.clock += delta;
    if (this.moves && this.options.timed && this.options.session.target) this.wait(delta);
    this.particles.update(delta);
    this.tick(delta);
  }

  /** Lo ocurrido antes de estar lista lo recoge `build` de la propia sesión. */
  handle(event: SessionEvent) {
    if (!this.ready) return;
    if (event.type === 'hit') {
      this.waited = 0;
      this.difficulty.hit(this.clock - this.lastHit);
      this.lastHit = this.clock;
      this.hit();
    } else if (event.type === 'miss') {
      this.difficulty.miss();
      this.miss();
    }
  }

  setPaused(paused: boolean) {
    this.paused = paused;
    if (this.ready) this.applyPause();
  }

  /** Ha terminado la explicación. Puede llegar antes de que la escena esté lista. */
  begin() {}

  close() {
    this.closed = true;
  }

  stats(): GameStats {
    return { fps: this.ready ? Math.round(this.game.loop.actualFps) : 0, quality: this.quality.level };
  }

  protected abstract build(): void;
  protected abstract tick(delta: number): void;
  protected abstract hit(): void;
  /** Pieza que se mueve un poco al fallar. */
  protected abstract current(): GameObjects.Container | undefined;

  /** Dibujos que se cargan al abrir el juego. */
  protected assets(): SvgAsset[] {
    return [];
  }

  protected get moves(): boolean {
    return !this.options.look.reducedMotion;
  }

  protected miss() {
    const body = this.current();
    if (body) this.motion.wobble(body);
  }

  /** Equipo lento: menos adornos. */
  protected simplify() {
    this.particles.setLimit(PARTICLES.low);
  }

  /** Con tiempo: pasado el plazo, la pieza se va y vuelve. */
  protected wait(delta: number) {
    const { waited, expired } = elapse(this.waited, delta);
    this.waited = waited;
    if (expired) this.options.onescape();
  }

  protected label(text: string, color = this.options.look.ink): GameObjects.Text {
    const { font } = this.options.look;
    const style = { fontFamily: font, fontSize: labelSize(text), fontStyle: 'bold', color };
    return this.add.text(0, 0, text, style).setOrigin(0.5);
  }

  /** Letra sobre una pastilla de alto contraste, con el borde del color del dedo. */
  protected pill(key: string): GameObjects.Container {
    const { look } = this.options;
    const { label, color } = look.piece(key);
    const text = this.label(label, look.line);
    const back = this.add
      .rectangle(0, 0, Math.max(130, text.width + 50), 130, toColor(look.paper))
      .setStrokeStyle(8, toColor(color))
      .setRounded(40);
    return this.add.container(0, 0, [back, text]).setScale(look.objectScale).setDepth(PILL_DEPTH);
  }

  private start() {
    this.build();
    this.ready = true;
    this.applyPause();
  }

  private applyPause() {
    // Con poco movimiento solo hay fundidos: se acaban, para que nada quede a medio ver.
    if (this.paused && this.moves) this.tweens.pauseAll();
    else this.tweens.resumeAll();
  }
}
