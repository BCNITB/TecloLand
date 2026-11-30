import type { GameObjects, Scene } from 'phaser';
import { createPool } from './pool';
import { PARTICLES } from './quality';

const GRAVITY = 420; // px/s²
const BURST_MS = 700;
const CONFETTI_MS = 1800;
const DEPTH = 100;
const STILL_PIECES = 6;

interface Particle {
  body: GameObjects.Star | GameObjects.Triangle;
  vx: number;
  vy: number;
  spin: number;
  age: number;
  life: number;
}

type Launch = Omit<Particle, 'body' | 'age'> & { x: number; y: number; color: number };

export type Particles = ReturnType<typeof createParticles>;

/** Estrellitas reutilizadas. Con poco movimiento salen quietas y se apagan. */
interface ParticleOptions {
  limit?: number;
  shape?: () => Particle['body'];
}

export function createParticles(
  scene: Scene,
  reduced: boolean,
  { limit = PARTICLES.high, shape = () => scene.add.star(0, 0, 5, 6, 14) }: ParticleOptions = {},
) {
  const pool = createPool<Particle>(
    () => ({
      body: shape().setDepth(DEPTH),
      vx: 0,
      vy: 0,
      spin: 0,
      age: 0,
      life: 1,
    }),
    limit,
  );

  function launch({ x, y, color, ...flight }: Launch) {
    const particle = pool.take();
    if (!particle) return;
    Object.assign(particle, flight, { age: 0 });
    particle.body.setPosition(x, y).setFillStyle(color).setAlpha(1).setAngle(0).setVisible(true);
  }

  const pick = (colors: readonly number[], index: number) => colors[index % colors.length] ?? 0xffffff;

  return {
    burst(x: number, y: number, colors: readonly number[], pieces = 14) {
      const count = reduced ? STILL_PIECES : pieces;
      for (let index = 0; index < count; index += 1) {
        const angle = (index / count) * 2 * Math.PI;
        const speed = reduced ? 0 : 180 + (index % 3) * 60;
        launch({
          x: x + (reduced ? Math.cos(angle) * 90 : 0),
          y: y + (reduced ? Math.sin(angle) * 90 : 0),
          color: pick(colors, index),
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - speed / 2,
          spin: reduced ? 0 : 240,
          life: BURST_MS,
        });
      }
    },
    /** Lluvia suave de lado a lado. */
    confetti(width: number, height: number, colors: readonly number[], pieces = 40) {
      for (let index = 0; index < pieces; index += 1) {
        launch({
          x: ((index * 0.7549) % 1) * width,
          y: reduced ? ((index * 0.5698) % 1) * height : -20 - (index % 5) * 24,
          color: pick(colors, index),
          vx: 0,
          vy: reduced ? 0 : 60,
          spin: reduced ? 0 : 120,
          life: CONFETTI_MS,
        });
      }
    },
    update(delta: number) {
      const seconds = delta / 1000;
      for (const particle of pool.live) {
        const { body, life } = particle;
        particle.age += delta;
        if (particle.age >= life) {
          body.setVisible(false);
          pool.release(particle);
          continue;
        }
        if (!reduced) {
          particle.vy += GRAVITY * seconds;
          body.x += particle.vx * seconds;
          body.y += particle.vy * seconds;
          body.angle += particle.spin * seconds;
        }
        body.setAlpha(1 - (particle.age / life) ** 2);
      }
    },
    setLimit: (next: number) => pool.setLimit(next),
  };
}
