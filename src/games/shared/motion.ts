/** Lo que se anima: cualquier pieza, o la cámara. */
export interface Body {
  x: number;
  y: number;
  alpha: number;
}

type Value = number | { from: number; to: number };
export type Move = Partial<
  Record<'x' | 'y' | 'scale' | 'scaleX' | 'scaleY' | 'angle' | 'alpha' | 'zoom', Value>
>;

export interface MoveOptions {
  ms: number;
  delay?: number;
  ease?: string;
  done?: () => void;
}

/** Lo que se usa de los tweens de Phaser. */
export interface TweenHost {
  add(config: object): unknown;
  killTweensOf(target: object | object[]): unknown;
}

const FADE_MS = 200;
const FADE_FROM = 0.4;

const end = (value: Value) => (typeof value === 'number' ? value : value.to);

export type Motion = ReturnType<typeof createMotion>;

/** El único sitio que crea tweens. Con poco movimiento, los desplazamientos son fundidos. */
export function createMotion(tweens: TweenHost, reduced: boolean) {
  function fade(target: Body, to: number, done?: () => void) {
    tweens.killTweensOf(target);
    if (to > 0) target.alpha = FADE_FROM * to;
    tweens.add({ targets: target, alpha: to, duration: FADE_MS, onComplete: done });
  }

  return {
    reduced,
    to(target: Body, move: Move, { ms, delay = 0, ease = 'Quad.Out', done }: MoveOptions) {
      if (!reduced) {
        tweens.add({ targets: target, ...move, duration: ms, delay, ease, onComplete: done });
        return;
      }
      const alpha = move.alpha === undefined ? 1 : end(move.alpha);
      // Lo que se va se apaga donde está.
      if (alpha > 0) {
        for (const [name, value] of Object.entries(move)) Object.assign(target, { [name]: end(value) });
      }
      fade(target, alpha, done);
    },
    /** Respuesta suave a un error. */
    wobble(target: Body) {
      if (reduced) fade(target, 1);
      else tweens.add({ targets: target, angle: { from: -6, to: 0 }, duration: 500, ease: 'Elastic.Out' });
    },
    /** Vaivén sin fin. Con poco movimiento no hay. */
    loop(target: Body, move: Move, ms: number) {
      if (reduced) return;
      tweens.add({ targets: target, ...move, duration: ms, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    },
    stop(target: Body | Body[]) {
      tweens.killTweensOf(target);
      for (const body of Array.isArray(target) ? target : [target]) body.alpha = 1;
    },
  };
}
