import type { CreatureId } from '../../core/rewards/creatures';
import type { SvgAsset } from '../shared/assets';
import { asset } from '../shared/svg';
import { BUDDIES } from './buddies';
import { FANTASY } from './fantasy';
import type { Draw, Pieces } from './pieces';
import { THINGS } from './things';

export const CREATURE_SIZE = 200;

const DRAWINGS: Readonly<Record<CreatureId, Draw>> = { ...BUDDIES, ...FANTASY, ...THINGS };

/** En qué paso sale cada pieza, de la de más atrás a la de más delante. */
const ORDER: readonly (readonly [keyof Pieces, number])[] = [
  ['back', 2],
  ['ears', 4],
  ['body', 0],
  ['front', 1],
  ['head', 3],
  ['marks', 4],
  ['face', 5],
];

/** Piezas en orden de dibujo, con el paso en que sale cada una. */
export function creatureLayers(id: CreatureId, edge: string): { step: number; svg: string }[] {
  const pieces = DRAWINGS[id](edge);
  return ORDER.map(([piece, step]) => ({ step, svg: pieces[piece] })).filter(({ svg }) => svg !== '');
}

const draw = (key: string, body: string) => asset(key, CREATURE_SIZE, CREATURE_SIZE, body);
const whole = (id: CreatureId, edge: string) =>
  creatureLayers(id, edge)
    .map(({ svg }) => svg)
    .join('');

/** Dibujo entero, para el álbum. */
export const creatureSvg = (id: CreatureId, edge: string): string => draw('', whole(id, edge)).svg;

export const layerKey = (id: CreatureId, index: number) => `creature-${id}-${index}`;
/** Entera y casi transparente: lo que falta por construir. */
export const ghostKey = (id: CreatureId) => `creature-${id}-ghost`;

export function creatureAssets(ids: Iterable<CreatureId>, edge: string): SvgAsset[] {
  return [...new Set(ids)].flatMap((id) => [
    draw(ghostKey(id), `<g opacity="0.2">${whole(id, edge)}</g>`),
    ...creatureLayers(id, edge).map(({ svg }, index) => draw(layerKey(id, index), svg)),
  ]);
}
