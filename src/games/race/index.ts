import { createGame } from '../createGame';
import { WORLD } from '../shared/layout';
import type { GameFactory } from '../types';
import { RaceScene } from './RaceScene';

export const createRace: GameFactory = (options) => createGame(new RaceScene(options), options, WORLD);
