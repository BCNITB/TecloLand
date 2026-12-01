import type { CarId } from '../../core/rewards/cars';
import { balloonSvg } from '../../games/balloons/art';
import { dropSvg, helperSvg } from '../../games/catch/art';
import { colorsFor } from '../../games/catch/layers';
import type { CatchTheme } from '../../games/catch/model';
import type { GameId, GamePalette } from '../../games/loader';
import { CREATURE_SIZE, creatureLayers, creatureSvg } from '../../games/magicWords/creatures';
import { carSvg } from '../../games/race/cars';
import { asset, path } from '../../games/shared/svg';

export type Move = 'still' | 'float' | 'pop' | 'road' | 'drive' | 'fall' | 'run' | 'build' | 'hop';

/** Posición y ancho en % del cuadro, que mide el doble de ancho que de alto. */
export interface Piece {
  src: string;
  x: number;
  y: number;
  width: number;
  move: Move;
  /** Turno: cuanto mayor, más tarde empieza. */
  turn: number;
}

export interface Preview {
  sky: string;
  pieces: readonly Piece[];
}

export interface PreviewLook {
  palette: GamePalette;
  highContrast: boolean;
  car: CarId;
  theme: CatchTheme;
}

const piece = (svg: string, x: number, y: number, width: number, move: Move, turn = 0): Piece => ({
  src: `data:image/svg+xml,${encodeURIComponent(svg)}`,
  x,
  y,
  width,
  move,
  turn,
});

const ground = (d: string, fill: string, edge: string) =>
  piece(asset('', 200, 100, path(d, fill, edge, 2)).svg, 0, 0, 100, 'still');

const HILLS = 'M-4 82Q40 66 90 80T204 76V104H-4z';

const BALLOONS = [
  ['round', 10, 22, 'float'],
  ['heart', 41, 6, 'pop'],
  ['bear', 72, 26, 'float'],
] as const;

const DRAW: Readonly<Record<GameId, (look: PreviewLook) => Preview>> = {
  balloons: ({ palette: { sky, mid, edge, sparks } }) => ({
    sky,
    pieces: [
      ground(HILLS, mid, edge),
      ...BALLOONS.map(([shape, x, y, move], index) =>
        piece(balloonSvg(shape, sparks[index] ?? edge, edge), x, y, 18, move, index),
      ),
    ],
  }),
  race: ({ palette: { sky, mid, edge }, highContrast, car }) => {
    const dashes = path('M0 5H400', 'none', '#ffffff', 4).replace('/>', ' stroke-dasharray="20 20"/>');
    return {
      sky,
      pieces: [
        ground('M-4 46Q50 30 100 44T204 40V104H-4z', mid, edge),
        ground('M-4 54H204V104H-4z', highContrast ? '#000000' : '#5b5e6b', edge),
        piece(asset('', 400, 10, dashes).svg, 0, 72, 200, 'road'),
        piece(carSvg('hare', edge), 52, 36, 24, 'drive', 1),
        piece(carSvg(car, edge), 20, 62, 28, 'drive'),
      ],
    };
  },
  catch: ({ palette, highContrast, theme }) => {
    const { sky, near, edge } = colorsFor(theme, palette, highContrast);
    return {
      sky,
      pieces: [
        ground(HILLS, near, edge),
        ...[14, 43, 72].map((x, index) =>
          piece(dropSvg(theme, palette.sparks[index] ?? edge, edge), x, 10 + index * 6, 14, 'fall', index),
        ),
        piece(helperSvg(theme, 1, edge), 35, 58, 30, 'run'),
      ],
    };
  },
  magicWords: ({ palette: { sky, far, edge } }) => ({
    sky,
    pieces: [
      ground('M-4 84H204V104H-4z', far, edge),
      piece(creatureSvg('cat', edge), 6, 44, 22, 'hop'),
      piece(creatureSvg('star', edge), 72, 44, 22, 'hop', 1),
      ...creatureLayers('dragon', edge).map(({ step, svg }) =>
        piece(asset('', CREATURE_SIZE, CREATURE_SIZE, svg).svg, 32, 10, 36, 'build', step),
      ),
    ],
  }),
};

/** Escena de muestra con los dibujos del propio juego. */
export const previewOf = (game: GameId, look: PreviewLook): Preview => DRAW[game](look);
