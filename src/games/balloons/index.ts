import { createGame } from '../createGame';
import { WORLD } from '../shared/layout';
import type { GameFactory } from '../types';
import { BalloonsScene } from './BalloonsScene';

export const createBalloons: GameFactory = (options) =>
  createGame(new BalloonsScene(options), options, WORLD);
