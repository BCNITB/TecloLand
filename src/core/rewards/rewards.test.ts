import { expect, it } from 'vitest';
import { addRewards, COLLECTIBLES, computeRewards, nextCollectible, NO_REWARDS } from './rewards';

it('terminar siempre da al menos una estrella', () => {
  expect([0, 0.5, 0.8, 0.94, 0.95, 1].map((accuracy) => computeRewards({ accuracy }))).toEqual([
    1, 1, 2, 2, 3, 3,
  ]);
});

it('las estrellas abren pegatinas una sola vez', () => {
  const first = addRewards(NO_REWARDS, 3);
  expect(first.gain).toEqual({ stars: 3, collectibles: ['sun', 'flower'] });
  expect(nextCollectible(first.rewards)).toEqual({ id: 'butterfly', missing: 3 });
  expect(addRewards(first.rewards, 1).gain.collectibles).toEqual([]);
});

it('la colección se puede completar', () => {
  const all = COLLECTIBLES.map(({ id }) => id);
  expect(nextCollectible({ stars: 75, collectibles: all })).toBeNull();
});
