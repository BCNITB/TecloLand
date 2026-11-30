import { createGame } from '../createGame';
import { WORLD } from '../shared/layout';
import type { GameFactory } from '../types';
import { MagicWordsScene } from './MagicWordsScene';

export const createMagicWords: GameFactory = (options) =>
  createGame(new MagicWordsScene(options), options, WORLD);
