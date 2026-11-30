import { describe, expect, it } from 'vitest';
import { SETTING_OPTIONS } from '../../core/settings/model';
import { WAIT_MS } from '../shared/layout';
import { above, BASKET_Y, DROP, dropAt, helperStage, laneX, layoutFor, REST_Y, waitingFor } from './model';

const { target, queue } = layoutFor(1);

describe('sitios', () => {
  for (const size of SETTING_OPTIONS.objectScale) {
    it(`a tamaño ${size}, las letras a la vista no se tapan ni salen de la pantalla`, () => {
      const layout = layoutFor(size);
      const radius = (DROP / 2) * layout.target.scale;
      const room = radius + (DROP / 2) * layout.queue.scale;
      expect(layout.target.y).toBeGreaterThan(radius);
      expect(layout.target.y + radius).toBeLessThan(BASKET_Y);
      for (let index = 0; index < 60; index += 1) {
        expect(laneX(index)).toBeGreaterThan(radius);
        for (let ahead = 1; ahead <= waitingFor('9-12', 4); ahead += 1) {
          expect(Math.abs(laneX(index) - laneX(index + ahead))).toBeGreaterThan(room);
        }
      }
    });
  }

  it('la letra crece con el tamaño de los objetos', () => {
    const big = layoutFor(1.5);
    expect(big.letter * big.target.scale).toBeCloseTo(1.5 * layoutFor(1).letter * target.scale);
  });

  it('esperan más letras con más edad y cuando va bien', () => {
    expect(waitingFor('6-8', 0)).toBe(1);
    expect(waitingFor('6-8', 2)).toBe(2);
    expect(waitingFor('9-12', 1)).toBe(2);
    expect(waitingFor('9-12', 4)).toBe(3);
  });
});

describe('caída', () => {
  it('entra por arriba y se queda en su sitio', () => {
    const start = dropAt(target, above(target), 0, 0, 0, 0);
    expect(start.y).toBeLessThan((-DROP / 2) * target.scale);
    expect(dropAt(target, above(target), 0, 5000, 0, 0)).toEqual({ ...target, alpha: 1 });
  });

  it('sin tiempo no cae', () => {
    for (const clock of [0, 400, 90_000]) {
      expect(Math.abs(dropAt(target, queue, clock, 5000, 0, 1).y - REST_Y)).toBeLessThan(6);
    }
  });

  it('con tiempo baja sin llegar a la cesta y se desvanece', () => {
    const end = dropAt(target, queue, 0, 5000, WAIT_MS, 0);
    expect(end.y).toBeGreaterThan(REST_Y + 50);
    expect(end.y).toBeLessThan(BASKET_Y);
    expect(end.alpha).toBe(0);
    expect(dropAt(target, queue, 0, 5000, WAIT_MS / 2, 0).alpha).toBe(1);
  });
});

it('el ayudante crece dos veces y no encoge', () => {
  const stages = Array.from({ length: 22 }, (_, done) => helperStage(done, 22));
  expect(new Set(stages)).toEqual(new Set([0, 1, 2]));
  expect([...stages].sort()).toEqual(stages);
  expect(helperStage(22, 22)).toBe(2);
  expect(helperStage(0, 0)).toBe(0);
});
