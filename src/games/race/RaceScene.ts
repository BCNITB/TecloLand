import type { GameObjects } from 'phaser';
import type { GameOptions } from '../types';
import { GameScene, toColor } from '../shared/GameScene';
import { WORLD } from '../shared/layout';
import { createMascot, mascotAssets, type Mascot } from '../shared/mascot';
import { createParticles, type Particles } from '../shared/particles';
import { PARTICLES } from '../shared/quality';
import { createWordSign } from '../shared/wordSign';
import { raceAssets } from './art';
import { carAssets } from './cars';
import { createField, OWN_Y } from './field';
import { createDial, createLights, createMap } from './hud';
import {
  boost,
  CAR_X,
  coast,
  createRace,
  finishX,
  leadFor,
  MAX_SPEED,
  RIVALS,
  STREAK,
  type RaceState,
} from './model';
import { createPanel, PANEL_X } from './panel';
import { createScenery, type Scenery } from './scenery';
import { createStart } from './start';

const SIGN = { x: 140, y: 50, maxWidth: 250 } as const;
const MASCOT = { x: 735, y: 208, scale: 0.52 } as const;
const DUST = 30;
const DUST_COLORS = [0xd8cfc0, 0xb8b0a4] as const;
const TURBO_MS = 900;
const EASE_MS = 160;
const CRUISE = 14; // px/s por marcha
const TELL_MS = 100;
/** Con la aguja quieta, racha que la llena. */
const FULL_STREAK = 15;

/** Gran Premio: cada acierto acelera. Los rivales siguen el ritmo del niño y nadie pierde. */
export class RaceScene extends GameScene {
  private readonly race: RaceState;
  private scenery!: Scenery;
  private mascot!: Mascot;
  private dust!: Particles;
  private field!: ReturnType<typeof createField>;
  private panel!: ReturnType<typeof createPanel>;
  private grid!: ReturnType<typeof createStart>;
  private sign!: ReturnType<typeof createWordSign>;
  private dial!: ReturnType<typeof createDial>;
  private map!: ReturnType<typeof createMap>;
  private letter: GameObjects.Container | undefined;
  /** Lo que se ve, que va un poco detrás de lo que es. */
  private shown = { progress: 0, left: 0, rivals: [] as readonly number[] };
  private speed = 0;
  private turbo = 0;
  private told = 0;
  private asked = false;

  constructor(options: GameOptions) {
    super(options);
    this.race = options.race ?? createRace(options.session.total, options.age);
  }

  override begin() {
    this.asked = true;
  }

  protected override assets() {
    const { look } = this.options;
    const cars = carAssets([look.car, ...RIVALS], look.palette.edge);
    return [...raceAssets(look), ...cars, ...mascotAssets(look)];
  }

  protected build() {
    const { look } = this.options;
    this.particles.setLimit(PARTICLES.high - DUST);
    this.scenery = createScenery(this, look);
    this.mascot = createMascot(this, this.motion, MASCOT.x, MASCOT.y, MASCOT.scale);
    this.panel = createPanel(this, look, this.juice);
    this.field = createField(this, look);
    this.dust = createParticles(this, !this.moves, { limit: DUST });
    this.dial = createDial(this, look);
    this.map = createMap(this, look);
    // A mitad de partida (al cambiar el tema) no hay salida.
    this.grid = createStart(createLights(this, look), !this.moves, this.race.progress > 0);
    this.sign = createWordSign(this, look, SIGN);
    this.shown = this.actual();
    this.deal();
    this.draw();
  }

  protected tick(delta: number) {
    this.speed = coast(this.speed, delta);
    this.tellSpeed();
    this.mascot.update(delta);
    this.dust.update(delta);
    if (!this.moves) return;
    this.grid.update(this.clock, this.asked);
    this.turbo = Math.max(0, this.turbo - delta);
    const cruise = this.grid.green ? CRUISE * this.race.gear : 0;
    const px = ((this.speed + cruise) * delta) / 1000;
    this.scenery.update(this.clock, delta, px);
    this.field.roll(px);
    this.follow(1 - 0.5 ** (delta / EASE_MS));
    this.draw();
  }

  protected hit() {
    this.grid.now(this.clock);
    this.speed = boost(this.speed, this.race.gear);
    const sparks = this.options.look.palette.sparks.map(toColor);
    const turbo = this.race.streak % STREAK === 0;
    this.dust.burst(CAR_X - 60, OWN_Y - 8, DUST_COLORS, 6);
    this.particles.burst(PANEL_X, this.panel.y, sparks, turbo ? 20 : 10);
    this.scenery.applaud();
    if (turbo) {
      this.turbo = this.moves ? TURBO_MS : 0;
      this.particles.confetti(WORLD.width, WORLD.height, sparks, 30);
      this.juice.zoom();
      this.juice.shake();
    }
    this.mascot.react(turbo ? 'surprise' : 'celebrate');
    this.deal();
    if (this.letter) this.juice.squash(this.letter, this.options.look.objectScale);
    if (this.moves) return;
    this.shown = this.actual();
    this.draw();
  }

  protected override miss() {
    super.miss();
    if (this.letter) this.motion.wobble(this.letter);
    this.speed *= 0.7;
    this.mascot.react('encourage');
  }

  protected current() {
    return this.field.own;
  }

  protected override simplify() {
    super.simplify();
    this.dust.setLimit(0);
    this.scenery.simplify();
  }

  private actual() {
    const { session } = this.options;
    const left = session.total - (session.target?.index ?? session.total);
    return { progress: this.race.progress, left, rivals: this.race.rivals };
  }

  /** Lo que se ve se acerca a lo que es. Con tiempo, los rivales se adelantan un poco y esperan. */
  private follow(ease: number) {
    const { progress, left, rivals } = this.actual();
    const { shown } = this;
    const lead = leadFor(this.waited);
    this.shown = {
      progress: shown.progress + (progress - shown.progress) * ease,
      left: shown.left + (left - shown.left) * ease,
      rivals: rivals.map((rival, index) => {
        const now = shown.rivals[index] ?? rival;
        return now + (rival + lead - now) * ease;
      }),
    };
  }

  /** Para el tono del motor: unas pocas veces por segundo basta. */
  private tellSpeed() {
    if (this.clock - this.told < TELL_MS) return;
    this.told = this.clock;
    this.options.onspeed?.(this.speed / MAX_SPEED);
  }

  private draw() {
    const { progress, rivals, left } = this.shown;
    const { gear, streak } = this.race;
    const fast = this.speed / MAX_SPEED;
    this.field.draw({ clock: this.clock, fast, turbo: this.turbo > 0, progress, rivals });
    this.scenery.placeFinish(finishX(left));
    this.dial(this.moves ? fast : streak / FULL_STREAK, gear);
    this.map(progress, rivals);
  }

  private deal() {
    if (this.letter) this.motion.stop(this.letter);
    this.letter?.destroy();
    const { target } = this.options.session;
    this.sign.show(target);
    this.letter = target ? this.pill(target.key).setPosition(PANEL_X, this.panel.y) : undefined;
    this.panel.frame(this.letter);
  }
}
