import type { GAMES } from '../lessons/types';
import { inAlbum, type CreatureId } from './creatures';

/** Pegatinas y estrellas con las que se consiguen, de menos a más. */
export const COLLECTIBLES = [
  { id: 'sun', stars: 1 },
  { id: 'flower', stars: 3 },
  { id: 'butterfly', stars: 6 },
  { id: 'kite', stars: 10 },
  { id: 'rainbow', stars: 15 },
  { id: 'boat', stars: 20 },
  { id: 'train', stars: 26 },
  { id: 'guitar', stars: 32 },
  { id: 'dolphin', stars: 40 },
  { id: 'balloon', stars: 50 },
  { id: 'rocket', stars: 60 },
  { id: 'planet', stars: 75 },
] as const;

export type CollectibleId = (typeof COLLECTIBLES)[number]['id'];
export type StarCount = 1 | 2 | 3;

export type GameName = (typeof GAMES)[number];

/** Partidas terminadas y estrellas de la mejor. */
export interface GameRecord {
  readonly plays: number;
  readonly best: StarCount;
}

export interface Rewards {
  readonly stars: number;
  readonly collectibles: readonly CollectibleId[];
  /** Álbum: criaturas hechas en Taller de criaturas. */
  readonly creatures: readonly CreatureId[];
  readonly games: Readonly<Partial<Record<GameName, GameRecord>>>;
}

export interface RewardGain {
  stars: StarCount;
  collectibles: readonly CollectibleId[];
  /** Solo las que no estaban en el álbum. */
  creatures: readonly CreatureId[];
}

export const NO_REWARDS: Rewards = { stars: 0, collectibles: [], creatures: [], games: {} };

/** Terminar siempre da una estrella; la precisión, hasta dos más. El ritmo no cuenta. */
export function computeRewards(result: { accuracy: number }): StarCount {
  if (result.accuracy >= 0.95) return 3;
  return result.accuracy >= 0.8 ? 2 : 1;
}

function nextRecord(old: GameRecord | undefined, earned: StarCount): GameRecord {
  return { plays: (old?.plays ?? 0) + 1, best: old && old.best > earned ? old.best : earned };
}

export function addRewards(
  rewards: Rewards,
  earned: StarCount,
  made: readonly CreatureId[] = [],
  game?: GameName,
): { rewards: Rewards; gain: RewardGain } {
  const stars = rewards.stars + earned;
  const fresh = COLLECTIBLES.filter((item) => item.stars <= stars && !rewards.collectibles.includes(item.id));
  const collectibles = fresh.map(({ id }) => id);
  const creatures = inAlbum(made).filter((id) => !rewards.creatures.includes(id));
  return {
    rewards: {
      stars,
      collectibles: [...rewards.collectibles, ...collectibles],
      creatures: inAlbum([...rewards.creatures, ...creatures]),
      games: game ? { ...rewards.games, [game]: nextRecord(rewards.games[game], earned) } : rewards.games,
    },
    gain: { stars: earned, collectibles, creatures },
  };
}

/** Siguiente pegatina y estrellas que faltan; `null` con la colección completa. */
export function nextCollectible(
  rewards: Pick<Rewards, 'stars' | 'collectibles'>,
): { id: CollectibleId; missing: number } | null {
  const next = COLLECTIBLES.find(({ id }) => !rewards.collectibles.includes(id));
  return next ? { id: next.id, missing: Math.max(next.stars - rewards.stars, 1) } : null;
}
