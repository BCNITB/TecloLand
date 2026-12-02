import type { GameObjects } from 'phaser';
import { GameScene, toColor } from '../shared/GameScene';
import { WORLD } from '../shared/layout';
import { createMascot, mascotAssets, type Mascot } from '../shared/mascot';
import { createParticles, type Particles } from '../shared/particles';
import { PARTICLES } from '../shared/quality';
import { createWordSign } from '../shared/wordSign';
import { balloonAssets } from './art';
import { createBalloon, drawString, sway, type Balloon } from './balloon';
import { BALLOON, balloonAt, balloonsFor, layoutFor, REST_Y, STREAK } from './model';
import { createSky, type Sky } from './sky';

const GOLD = '#f5c518';
const MASCOT = { x: 722, y: 316, scale: 0.58 } as const;
const SIGN = { x: 452, y: 280, maxWidth: 340 } as const;
const SHARDS = 40;
const MOVE_MS = 250;
const POP_MS = 110;
const WAVE_MS = 350;
const STAGGER_MS = 120;
const RING = { line: 10, halo: 18 } as const;

export class BalloonsScene extends GameScene {
  private readonly layout = layoutFor(this.options.age, this.options.look.objectScale);
  private balloons: Balloon[] = [];
  private sky!: Sky;
  private mascot!: Mascot;
  private shards!: Particles;
  private strings!: GameObjects.Graphics;
  private ring: GameObjects.Container | undefined;
  private sign!: ReturnType<typeof createWordSign>;
  private streak = 0;

  protected override assets() {
    const { look, session } = this.options;
    const colors = new Set(session.upcoming(session.total).map(({ key }) => look.piece(key).color));
    return [...balloonAssets(look.palette, [...colors], GOLD), ...mascotAssets(look)];
  }

  protected build() {
    const { look } = this.options;
    this.particles.setLimit(PARTICLES.high - SHARDS);
    this.sky = createSky(this, this.motion, toColor(look.palette.sky));
    this.mascot = createMascot(this, this.motion, MASCOT.x, MASCOT.y, MASCOT.scale);
    this.strings = this.add.graphics();
    if (look.targetRing) this.ring = this.addRing();
    this.sign = createWordSign(this, look, SIGN);
    this.shards = createParticles(this, !this.moves, {
      limit: SHARDS,
      shape: () => this.add.triangle(0, 0, 0, 22, 11, 0, 24, 20),
    });
    this.refill();
    this.place();
  }

  protected tick(delta: number) {
    this.sky.update(this.clock, delta);
    this.mascot.update(delta);
    this.shards.update(delta);
    this.place();
  }

  protected hit() {
    const popped = this.balloons.shift();
    this.streak += 1;
    const rain = this.streak % STREAK === 0;
    const last = this.balloons.length === 0; // la palabra, entera
    if (popped) this.pop(popped);
    this.balloons.forEach(({ body }, index) => this.moveTo(body, index));
    this.refill(rain);
    this.place();
    this.sky.startle();
    if (rain || popped?.golden) {
      this.particles.confetti(WORLD.width, WORLD.height, this.sparks);
      this.juice.zoom();
    }
    this.mascot.react(rain || last ? 'surprise' : 'celebrate');
  }

  protected override miss() {
    super.miss();
    this.streak = 0;
    this.mascot.react('encourage');
  }

  /** Con tiempo, el ritmo se adapta; el globo que se va entra otra vez por abajo. */
  protected override wait(delta: number) {
    const before = this.waited;
    super.wait(delta * this.difficulty.speed);
    const [first] = this.balloons;
    if (this.waited < before && first) first.born = this.clock;
  }

  protected current() {
    return this.balloons[0]?.body;
  }

  protected override simplify() {
    super.simplify();
    this.shards.setLimit(0);
    this.sky.simplify();
  }

  private get sparks() {
    return this.options.look.palette.sparks.map(toColor);
  }

  /** Completa los huecos. Los de una palabra nueva entran uno detrás de otro. */
  private refill(golden = false) {
    const { session, look } = this.options;
    const { slots, letter } = this.layout;
    const fresh = this.balloons.length;
    const next = balloonsFor(session.upcoming(slots.length)).slice(fresh);
    next.forEach(({ key, index }, order) => {
      const slot = slots[fresh + order];
      if (!slot) return;
      const balloon = createBalloon(this, look, this.label(look.piece(key).label, look.line), {
        key,
        index,
        golden: golden && order === 0,
        gold: GOLD,
        slot,
        letter,
        born: this.clock + order * STAGGER_MS,
      });
      if (!this.moves) this.motion.to(balloon.body, { alpha: 1 }, { ms: MOVE_MS });
      this.balloons.push(balloon);
    });
    this.sign.show(session.target);
    this.ring?.setVisible(session.target !== null);
  }

  private place() {
    const clock = this.moves ? this.clock : 0;
    this.strings.clear().lineStyle(3, toColor(this.options.look.line));
    this.balloons.forEach((balloon, index) => {
      const slot = this.layout.slots[index];
      if (!slot) return;
      const { body, born, phase } = balloon;
      if (this.moves) {
        const waited = index === 0 ? this.waited : 0;
        const { x, y } = balloonAt(slot, clock, Math.max(0, clock - born), waited, phase);
        body.y = y;
        // De lado solo se mueve al irse y al volver: lo demás lo lleva `moveTo`.
        if (index === 0 && (x < slot.x || body.x < slot.x)) body.x = x;
        sway(balloon, clock);
      } else body.y = slot.y;
      drawString(this.strings, balloon, clock);
    });
    const body = this.current();
    if (body) this.ring?.setPosition(body.x, body.y);
  }

  private moveTo(body: GameObjects.Container, index: number) {
    const slot = this.layout.slots[index];
    if (!slot) return;
    this.motion.stop(body);
    body.setAngle(0);
    this.motion.to(body, { x: slot.x, scale: slot.scale }, { ms: MOVE_MS });
  }

  /** Trazo grueso del color del texto con halo del color del papel: contrasta con cualquier fondo. */
  private addRing() {
    const { look } = this.options;
    const scale = this.layout.slots[0]?.scale ?? 1;
    const width = (BALLOON.width + 26) * scale;
    const height = (BALLOON.height + 26) * scale;
    const ring = this.add.container(0, REST_Y, [
      this.add.ellipse(0, 0, width, height).setStrokeStyle(RING.halo, toColor(look.paper)),
      this.add.ellipse(0, 0, width, height).setStrokeStyle(RING.line, toColor(look.line)),
    ]);
    this.juice.ring(ring);
    return ring;
  }

  private pop({ body, color, golden }: Balloon) {
    const { x, y, scale } = body;
    this.motion.stop(body);
    this.motion.to(
      body,
      { scaleX: scale * 1.25, scaleY: scale * 0.8, alpha: 0 },
      { ms: POP_MS, done: () => body.destroy() },
    );
    const wave = this.add.circle(x, y, 90).setStrokeStyle(8, color);
    this.motion.to(
      wave,
      { scale: { from: 0.5, to: 1.7 }, alpha: { from: 0.9, to: 0 } },
      { ms: WAVE_MS, done: () => wave.destroy() },
    );
    this.shards.burst(x, y, [color], 8);
    this.particles.burst(x, y, [color, ...this.sparks], golden ? 24 : 12);
  }
}
