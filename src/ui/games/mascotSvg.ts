import type { AvatarId } from '../../core/storage';
import { MASCOT_SIZE, type MascotMood } from '../../games/shared/mascot';
import { CHARACTERS } from '../art/avatars';
import { face, HANDS, type Expression } from '../art/face';
import { INK, oval, type Shape } from '../art/shapes';

const EXPRESSIONS: Readonly<Record<MascotMood, Expression>> = {
  idle: 'calm',
  celebrate: 'party',
  encourage: 'cheer',
  surprise: 'surprise',
  wink: 'wink',
};
/** En reposo, con los brazos abajo. */
const RESTING = [72, 72] as const;

function path({ d, fill = 'none', line = 3 }: Shape, stroke = INK): string {
  const color = line > 0 ? stroke : 'none';
  return `<path d="${d}" fill="${fill}" stroke="${color}" stroke-width="${line}"/>`;
}

/** El mismo personaje que `Mascot.svelte`, como texto para la textura. `arm`: color de los brazos. */
export function mascotSvg(id: AvatarId, mood: MascotMood, arm: string): string {
  const character = CHARACTERS[id];
  const expression = EXPRESSIONS[mood];
  const [left, right] = HANDS[expression] ?? RESTING;
  const { width, height } = MASCOT_SIZE;
  const shapes = [
    path({ d: `M18 66L-4 ${left}`, line: 8 }, arm),
    path({ d: `M82 66L104 ${right}`, line: 8 }, arm),
    path({ d: oval(-5, left, 9), fill: character.hand }),
    path({ d: oval(105, right, 9), fill: character.hand }),
    ...[...character.body, ...face(character, expression)].map((shape) => path(shape)),
  ];
  return (
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="-16 -6 132 112"` +
    ` stroke-linecap="round" stroke-linejoin="round">${shapes.join('')}</svg>`
  );
}
