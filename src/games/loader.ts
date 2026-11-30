import type { GameFactory } from './types';

export type { GameAdapter, GameFactory, GameLook, GameOptions, GamePalette, GameStats } from './types';

const LOADERS = {
  balloons: async (): Promise<GameFactory> => (await import('./balloons')).createBalloons,
  race: async (): Promise<GameFactory> => (await import('./race')).createRace,
  catch: async (): Promise<GameFactory> => (await import('./catch')).createCatch,
  magicWords: async (): Promise<GameFactory> => (await import('./magicWords')).createMagicWords,
};

export type GameId = keyof typeof LOADERS;
export const GAME_IDS = Object.keys(LOADERS) as GameId[];

export function findGame(id: string): GameId | undefined {
  return GAME_IDS.find((game) => game === id);
}

/** `demo`: escena de prueba, fuera del menú. */
export type StageId = GameId | 'demo';

/** Phaser se descarga solo al abrir un juego. */
export async function loadGame(id: StageId): Promise<GameFactory> {
  return id === 'demo' ? (await import('./demo')).createDemo : LOADERS[id]();
}
