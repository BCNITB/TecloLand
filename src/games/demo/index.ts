import { createGame } from '../createGame';
import { WORLD } from '../shared/layout';
import type { GameFactory } from '../types';
import { DemoScene } from './DemoScene';

export const createDemo: GameFactory = (options) => createGame(new DemoScene(options), options, WORLD);
