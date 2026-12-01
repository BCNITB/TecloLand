import { expect, it } from 'vitest';
import { addRewards, COLLECTIBLES, computeRewards, nextCollectible, NO_REWARDS } from './rewards';

it('terminar siempre da al menos una estrella', () => {
  expect([0, 0.5, 0.8, 0.94, 0.95, 1].map((accuracy) => computeRewards({ accuracy }))).toEqual([
    1, 1, 2, 2, 3, 3,
  ]);
});

it('las estrellas abren pegatinas una sola vez', () => {
  const first = addRewards(NO_REWARDS, 3);
  expect(first.gain).toEqual({ stars: 3, collectibles: ['sun', 'flower'], creatures: [] });
  expect(nextCollectible(first.rewards)).toEqual({ id: 'butterfly', missing: 3 });
  expect(addRewards(first.rewards, 1).gain.collectibles).toEqual([]);
});

it('la colección se puede completar', () => {
  const all = COLLECTIBLES.map(({ id }) => id);
  expect(nextCollectible({ stars: 75, collectibles: all })).toBeNull();
});

it('cada criatura entra una vez en el álbum', () => {
  const first = addRewards(NO_REWARDS, 1, ['fox', 'cat', 'fox']);
  expect(first.gain.creatures).toEqual(['cat', 'fox']);
  const second = addRewards(first.rewards, 1, ['bear', 'cat']);
  expect(second.gain.creatures).toEqual(['bear']);
  expect(second.rewards.creatures).toEqual(['bear', 'cat', 'fox']);
});

it('cada juego guarda sus partidas y su mejor resultado', () => {
  const first = addRewards(NO_REWARDS, 3, [], 'race').rewards;
  const second = addRewards(first, 1, [], 'race').rewards;
  expect(second.games).toEqual({ race: { plays: 2, best: 3 } });
  expect(addRewards(second, 2).rewards.games).toEqual(second.games);
});
