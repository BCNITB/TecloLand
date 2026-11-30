import { createGame } from '../createGame';
import { WORLD } from '../shared/layout';
import type { GameFactory } from '../types';
import { CatchScene } from './CatchScene';

export const createCatch: GameFactory = (options) => createGame(new CatchScene(options), options, WORLD);
