import type { GameObjects } from 'phaser';
import { GameScene, toColor } from '../shared/GameScene';
import { WORLD } from '../shared/layout';
import { createMascot, mascotAssets, type Mascot } from '../shared/mascot';
import { createWordSign } from '../shared/wordSign';
import { pieceAssets } from './art';
import { createDrop, type Drop } from './drop';
import { createHelper, type Helper } from './helper';
import { colorsFor, layerAssets } from './layers';
import { above, BASKET_Y, DROP, dropAt, helperStage, layoutFor, REST_Y, STREAK, waitingFor } from './model';
import { createScenery } from './scenery';

const MASCOT = { x: 722, y: 316, scale: 0.58 } as const;
const SIGN = { x: 696, y: 60, maxWidth: 190 } as const;
const FALL_MS = 200;
const MOVE_MS = 250;

/** Lluvia de letras: el ayudante-cesta corre a por la de abajo y la atrapa. */
export class CatchScene extends GameScene {
  private readonly layout = layoutFor(this.options.look.objectScale);
  private readonly colors = colorsFor(
    this.options.look.catchTheme,
    this.options.look.palette,
    this.options.look.highContrast,
  );
  private drops: Drop[] = [];
  private scenery!: ReturnType<typeof createScenery>;
  private helper!: Helper;
  private mascot!: Mascot;
  private ring!: GameObjects.Container;
  private sign!: ReturnType<typeof createWordSign>;
  private streak = 0;
  private lastX = 0;

  protected override assets() {
    const { look, session } = this.options;
    const fingers = new Set(session.upcoming(session.total).map(({ key }) => look.piece(key).color));
    return [
      ...layerAssets(look.catchTheme, this.colors),
      ...pieceAssets(look.catchTheme, [...fingers], this.colors.edge),
      ...mascotAssets(look),
    ];
  }

  protected build() {
    const { look } = this.options;
    this.scenery = createScenery(this, this.colors, !this.moves);
    this.mascot = createMascot(this, this.motion, MASCOT.x, MASCOT.y, MASCOT.scale);
    this.helper = createHelper(this, this.motion, this.juice, this.stage);
    this.lastX = this.helper.x;
    this.ring = this.addRing();
    this.sign = createWordSign(this, look, SIGN);
    this.refill();
    this.place();
  }

  protected tick(delta: number) {
    const { x } = this.helper;
    this.scenery.update(this.clock, delta, x - this.lastX);
    this.lastX = x;
    this.mascot.update(delta);
    this.place();
  }

  protected hit() {
    const caught = this.drops.shift();
    this.streak += 1;
    const rain = this.streak % STREAK === 0;
    if (caught) this.catch(caught);
    const [first] = this.drops;
    if (first) this.promote(first);
    this.refill();
    this.place();
    this.scenery.cheer();
    const grown = this.helper.grow(this.stage);
    if (rain || grown) {
      this.particles.confetti(WORLD.width, WORLD.height, this.sparks);
      this.juice.zoom();
    }
    this.mascot.react(rain || grown ? 'surprise' : 'celebrate');
  }

  protected override miss() {
    super.miss();
    this.streak = 0;
    this.mascot.react('encourage');
  }

  /** Con tiempo, el ritmo se adapta; la que se desvanece entra otra vez por arriba. */
  protected override wait(delta: number) {
    const before = this.waited;
    super.wait(delta * this.difficulty.speed);
    const [first] = this.drops;
    if (this.waited < before && first)
      Object.assign(first, { since: this.clock, from: above(this.layout.target) });
  }

  protected current() {
    return this.drops[0]?.body;
  }

  protected override simplify() {
    super.simplify();
    this.scenery.simplify();
  }

  private get sparks() {
    return this.options.look.palette.sparks.map(toColor);
  }

  private get stage() {
    const { target, total } = this.options.session;
    return helperStage(target?.index ?? total, total);
  }

  /** La primera de la cola pasa a ser la que toca. */
  private promote(drop: Drop) {
    const { target } = this.layout;
    const { body } = drop;
    drop.from = { y: body.y, scale: body.scale };
    drop.since = this.clock;
    if (!this.moves) this.motion.to(body, { y: target.y, scale: target.scale }, { ms: MOVE_MS });
  }

  private refill() {
    const { session, look, age } = this.options;
    const { target, queue, letter } = this.layout;
    // Si el nivel baja, las que ya esperan se quedan.
    const room = Math.max(1 + waitingFor(age, this.difficulty.level), this.drops.length);
    for (const { key, index } of session.upcoming(room).slice(this.drops.length)) {
      const slot = this.drops.length === 0 ? target : queue;
      const text = this.label(look.piece(key).label, look.line);
      const drop = createDrop(this, look, text, { key, index, slot, letter, since: this.clock });
      if (!this.moves) this.motion.to(drop.body, { alpha: 1 }, { ms: MOVE_MS });
      this.drops.push(drop);
    }
    this.sign.show(session.target);
    this.ring.setVisible(session.target !== null);
  }

  private place() {
    const { target, queue } = this.layout;
    if (this.moves) {
      this.drops.forEach(({ body, from, since, phase }, index) => {
        const waited = index === 0 ? this.waited : 0;
        const slot = index === 0 ? target : queue;
        const { y, scale, alpha } = dropAt(slot, from, this.clock, this.clock - since, waited, phase);
        body.setScale(scale).setAlpha(alpha).y = y;
      });
    }
    const body = this.current();
    if (body) this.ring.setPosition(body.x, body.y).setAlpha(this.moves ? body.alpha : 1);
  }

  /** Aro doble, claro y oscuro: se ve sobre cualquier fondo. */
  private addRing() {
    const { look } = this.options;
    const radius = (DROP / 2 + 6) * this.layout.target.scale;
    const ring = this.add.container(0, REST_Y, [
      this.add.circle(0, 0, radius).setStrokeStyle(10, toColor(look.line)),
      this.add.circle(0, 0, radius).setStrokeStyle(5, toColor(look.paper)),
    ]);
    this.juice.ring(ring);
    return ring;
  }

  private catch({ body, color }: Drop) {
    const { x } = body;
    this.helper.run(x);
    this.motion.stop(body);
    body.setAngle(0);
    this.motion.to(
      body,
      { y: BASKET_Y, scale: 0.3, alpha: 0 },
      {
        ms: FALL_MS,
        ease: 'Quad.In',
        done: () => {
          body.destroy();
          this.helper.caught();
          this.particles.burst(x, BASKET_Y - 20, [color, ...this.sparks], 12);
        },
      },
    );
  }
}
