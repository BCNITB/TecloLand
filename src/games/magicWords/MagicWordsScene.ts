import { GameScene, toColor } from '../shared/GameScene';
import { WORLD } from '../shared/layout';
import { createMascot, mascotAssets, type Mascot } from '../shared/mascot';
import { BENCH, createCreature, SHELF_PLACES, shelfPlace, type Creature } from './creature';
import { creatureAssets } from './creatures';
import { lettersAt, madeBy, spellAt, stepsShown, wordY } from './model';
import { createPanel } from './panel';
import { createWorkshop, workshopAssets } from './workshop';

const MASCOT = { x: 720, y: 316, scale: 0.55 } as const;

/** Taller de criaturas: cada letra pone una pieza y, con la palabra entera, la criatura cobra vida. */
export class MagicWordsScene extends GameScene {
  private readonly spells = this.options.spells ?? [];
  private workshop!: ReturnType<typeof createWorkshop>;
  private panel!: ReturnType<typeof createPanel>;
  private mascot!: Mascot;
  private creature: Creature | undefined;
  /** Terminadas; solo quedan a la vista las últimas. */
  private shelf: Creature[] = [];
  private made = 0;

  protected override assets() {
    const { look } = this.options;
    return [
      ...workshopAssets(look.palette, look.highContrast),
      ...creatureAssets(
        this.spells.map(({ creature }) => creature),
        look.palette.edge,
      ),
      ...mascotAssets(look),
    ];
  }

  protected build() {
    const { look } = this.options;
    this.workshop = createWorkshop(this, look.palette, !this.moves);
    this.mascot = createMascot(this, this.motion, MASCOT.x, MASCOT.y, MASCOT.scale);
    this.panel = createPanel(this, look, this.motion, (text, color) => this.label(text, color));
    const made = madeBy(this.spells, this.index);
    made.forEach((id, index) => {
      if (index < made.length - SHELF_PLACES) return;
      const creature = createCreature(this, this.motion, this.juice, id, Infinity);
      creature.settle(shelfPlace(index));
      this.shelf.push(creature);
    });
    this.made = made.length;
    this.startSpell();
  }

  protected tick(delta: number) {
    this.workshop.update(delta);
    this.mascot.update(delta);
    this.panel.place(wordY(this.waited, !this.moves));
    if (!this.moves) return;
    for (const creature of this.shelf) creature.dance(this.clock, this.workshop.joy);
  }

  protected hit() {
    const { target } = this.options.session;
    const alive = madeBy(this.spells, this.index).length > this.made;
    const { x, y } = this.panel.tile ?? BENCH;
    this.particles.burst(x, Math.max(y, wordY(0, true)), this.sparks, 8);
    if (alive) this.finish();
    else this.creature?.grow(this.shown);
    if (!target) this.panel.hide();
    else if (alive) this.startSpell();
    else this.write();
    this.mascot.react(alive ? 'surprise' : 'celebrate');
  }

  protected override miss() {
    super.miss();
    this.mascot.react('encourage');
  }

  protected current() {
    return this.panel.tile;
  }

  protected override simplify() {
    super.simplify();
    this.workshop.simplify();
  }

  private get index() {
    const { target, total } = this.options.session;
    return target?.index ?? total;
  }

  private get sparks() {
    return this.options.look.palette.sparks.map(toColor);
  }

  private get shown() {
    const spell = spellAt(this.spells, this.index);
    return spell ? stepsShown(this.index - spell.start, spell.letters.length) : 0;
  }

  /** Cobra vida y se va a la estantería, en el sitio de la más antigua. */
  private finish() {
    const { creature } = this;
    this.creature = undefined;
    if (!creature) return;
    creature.grow(Infinity);
    creature.leave(shelfPlace(this.made));
    this.made += 1;
    this.shelf.push(creature);
    if (this.shelf.length > SHELF_PLACES) this.shelf.shift()?.destroy();
    this.workshop.cheer();
    this.particles.burst(BENCH.x, BENCH.y, this.sparks);
    this.particles.confetti(WORLD.width, WORLD.height, this.sparks);
    this.juice.zoom();
  }

  /** Criatura nueva, aún por construir. */
  private startSpell() {
    const spell = spellAt(this.spells, this.index);
    if (!spell) return;
    this.creature = createCreature(this, this.motion, this.juice, spell.creature, this.shown);
    this.motion.to(this.creature.body, { alpha: { from: 0, to: 1 } }, { ms: 300 });
    this.write();
  }

  private write() {
    const spell = spellAt(this.spells, this.index);
    if (!spell) return;
    const { letters, at } = lettersAt(spell, this.index - spell.start);
    this.panel.show(letters, at);
    this.panel.place(wordY(this.waited, !this.moves));
  }
}
