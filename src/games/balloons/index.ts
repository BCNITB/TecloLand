import { createGame } from '../createGame';
import type { GameFactory } from '../types';
import { BalloonsScene } from './BalloonsScene';
import { WORLD } from './model';

export const createBalloons: GameFactory = (options) =>
  createGame(new BalloonsScene(options), options, WORLD);
