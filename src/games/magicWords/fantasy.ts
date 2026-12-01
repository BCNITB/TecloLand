import { dot, oval, path } from '../shared/svg';
import { both, buddy, rope, spots } from './pieces';

const ORANGE = '#f2a65a';
const DARK = '#4a4a57';

const batWing = (fur: string, edge: string) =>
  both(path('M66 132Q30 84 4 108q12 10 10 30 14-6 22 10 10-10 30 4z', fur, edge, 4));
/** Los que vuelan de noche o salen de los cuentos, con el mismo cuerpo. */
export const FANTASY = {
  bat: buddy({
    fur: '#8d7abb',
    light: '#d8cdf0',
    back: (edge) => batWing('#5f4f8c', edge),
    ears: (edge) =>
      both(
        path('M50 70Q32 30 48 6q30 10 44 30z', '#8d7abb', edge, 4) +
          path('M56 46q-4-14 0-22 12 6 18 14z', '#f7b9c4', 'none'),
      ),
    marks: (edge) => both(path('M88 100l5 13 5-12z', '#ffffff', edge, 2)),
  }),
  dinosaur: buddy({
    fur: '#6fbf73',
    light: '#e4f2c0',
    back: (edge) =>
      path('M132 150q30 6 52-18 10 50-58 56z', '#6fbf73', edge, 4) +
      path('M150 148l6-16 10 10 6-14 12 4', ORANGE, edge),
    ears: (edge) => path('M58 48l2-30 20 18L86 8l14 22 14-22 6 28 20-18 2 30z', ORANGE, edge, 4),
    marks: () =>
      spots(
        [
          [64, 84, 6],
          [56, 72, 4],
          [136, 84, 6],
          [144, 72, 4],
          [72, 140, 6],
          [128, 138, 7],
        ],
        '#3f8f4f',
      ),
  }),
  dragon: buddy({
    fur: '#ef6b5a',
    light: '#ffd98a',
    back: (edge) => batWing('#b983d9', edge) + rope('M134 174q40 8 44-22', '#ef6b5a', edge),
    ears: (edge) => both(path('M66 46Q44 30 50 6q26 8 36 30z', '#ffd23f', edge, 4)),
    marks: (edge) =>
      path('M90 36l10-16 10 16-4 12h-12z', '#ffd23f', edge) +
      path('M82 148h36M80 160h40M86 172h28', 'none', '#c98f4e', 3) +
      both(dot(90, 86, 3, DARK)),
  }),
  fairy: buddy({
    fur: '#f3c9a5',
    light: '#ffd1e6',
    clothes: '#f28ac0',
    back: (edge) =>
      both(
        path('M70 136Q20 70 6 112q-2 34 60 40z', '#bfe6ff', edge, 4) +
          path('M68 152q-50 4-44 34 28 10 50-20z', '#e4d4ff', edge, 4),
      ),
    ears: (edge) => oval(100, 72, 60, 54, '#8a4fbf', edge, 4),
    marks: (edge) =>
      path('M54 60q10-34 46-32 38-2 46 32-30 2-44-16-16 18-48 16z', '#8a4fbf', edge, 4) +
      path('M72 30l6-20 12 12L100 4l10 18 12-12 6 20z', '#ffd23f', edge),
  }),
};
