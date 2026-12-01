import { dot, oval, path } from '../shared/svg';
import { both, buddy, rope, spots } from './pieces';

const DARK = '#4a4a57';
const ORANGE = '#f2a65a';
const CREAM = '#fff1dc';

const roundEars = (fur: string, light: string) => (edge: string) =>
  both(dot(60, 38, 17, fur, edge, 4) + dot(60, 38, 9, light));
const beak = (edge: string) => path('M88 80h24l-12 18z', ORANGE, edge);
const wing = (fur: string, edge: string) => both(path('M66 122Q22 136 32 182q30-4 40-30z', fur, edge, 4));
/** Animales: un cuerpo común con sus piezas propias. */
export const BUDDIES = {
  bear: buddy({
    fur: '#a9713f',
    light: '#e8c79a',
    back: (edge) => dot(146, 172, 14, '#a9713f', edge, 4),
    ears: roundEars('#a9713f', '#e8c79a'),
    marks: (edge) => path('M84 34q16-12 32 0', 'none', edge, 4),
  }),
  cat: buddy({
    fur: ORANGE,
    light: CREAM,
    ears: (edge) =>
      both(path('M54 64L50 14 92 36z', ORANGE, edge, 4) + path('M62 44l-2-14 14 8z', '#f7b9c4', 'none')),
    marks: (edge) =>
      path('M100 34v14M86 36l3 11M114 36l-3 11', 'none', '#b5651d', 5) +
      both(path('M72 92l-32-5M72 98l-30 6', 'none', edge, 3)),
  }),
  dog: buddy({
    fur: '#d9b382',
    light: '#ffffff',
    ears: (edge) => both(path('M68 38Q26 34 28 82q6 26 30 4z', '#8a5a34', edge, 4)),
    marks: () => oval(122, 62, 21, 23, '#8a5a34', 'none') + dot(80, 138, 8, '#8a5a34'),
  }),
  fox: buddy({
    fur: '#ef7d3a',
    light: '#fff5e6',
    back: (edge) =>
      path('M134 178q56 4 52-62-38 6-56 40z', '#ef7d3a', edge, 4) +
      path('M186 116q-18 4-28 14 16 4 26 14 4-12 2-28z', '#fff5e6', edge),
    ears: (edge) =>
      both(path('M52 66L44 10 92 34z', '#ef7d3a', edge, 4) + path('M60 42l-4-18 18 10z', DARK, 'none')),
    marks: (edge) => both(path('M52 80q22 0 28 24-20 2-28-24z', '#fff5e6', edge, 2)),
  }),
  lion: buddy({
    fur: '#f5c04f',
    light: CREAM,
    ears: (edge) => {
      const mane = Array.from({ length: 12 }, (_, index) => {
        const angle = (index / 12) * 2 * Math.PI;
        return dot(100 + Math.cos(angle) * 48, 74 + Math.sin(angle) * 44, 18, '#b5651d', edge, 4);
      });
      return mane.join('');
    },
    marks: (edge) => both(path('M74 92l-22-4M74 98l-20 5', 'none', edge, 3)),
  }),
  tiger: buddy({
    fur: '#f59a3a',
    light: CREAM,
    ears: roundEars('#f59a3a', CREAM),
    marks: () =>
      path('M100 32v16M86 34l4 13M114 34l-4 13', 'none', DARK, 6) +
      both(path('M53 78l14-2M56 90l13-5M60 146l14 3M62 160l12 1', 'none', DARK, 6)),
  }),
  horse: buddy({
    fur: '#a8683c',
    light: '#e0b48a',
    back: (edge) => path('M134 160q44-12 44 34-26 2-46-16z', '#5a3521', edge, 4),
    ears: (edge) => both(path('M62 52Q56 22 70 10q14 14 14 30z', '#a8683c', edge, 4)),
    marks: (edge) => path('M80 34q20-30 42-2 4 22-16 26 2-12-8-10-16 4-18-14z', '#5a3521', edge),
  }),
  cow: buddy({
    fur: '#ffffff',
    light: '#f7b9c4',
    ears: (edge) =>
      both(path('M72 42Q58 30 64 12q16 6 20 26z', CREAM, edge, 4) + oval(42, 58, 20, 11, '#ffffff', edge, 4)),
    marks: (edge) =>
      oval(76, 60, 22, 24, DARK, 'none') +
      oval(124, 142, 13, 11, DARK, 'none') +
      path('M92 34l8 10 8-10', 'none', edge),
  }),
  giraffe: buddy({
    fur: '#f7cf6b',
    light: CREAM,
    ears: (edge) =>
      both(
        rope('M82 42V16', '#f7cf6b', edge, 8) +
          dot(82, 14, 9, '#a9713f', edge, 4) +
          oval(46, 52, 16, 9, '#f7cf6b', edge, 4),
      ),
    marks: () =>
      spots(
        [
          [100, 42, 8],
          [66, 48, 6],
          [134, 48, 6],
          [64, 90, 6],
          [136, 90, 6],
          [70, 138, 8],
          [130, 138, 8],
        ],
        '#b5763a',
      ),
  }),
  elephant: buddy({
    fur: '#a9b4c6',
    light: '#d5dce8',
    ears: (edge) => both(oval(42, 72, 36, 38, '#a9b4c6', edge, 4) + oval(42, 74, 22, 25, '#f7b9c4', 'none')),
    marks: (edge) =>
      path('M86 104q0 24-14 34 4 14 20 8 20-10 22-42z', '#a9b4c6', edge, 4) +
      path('M88 124l16 4M84 134l14 5', 'none', edge, 2),
  }),
  hippo: buddy({
    fur: '#a48fc0',
    light: '#cbb6e2',
    back: (edge) => rope('M138 168q18 2 20-12', '#a48fc0', edge, 8),
    ears: roundEars('#a48fc0', '#f7b9c4'),
    marks: (edge) =>
      oval(100, 96, 40, 24, '#cbb6e2', edge, 4) +
      both(
        dot(84, 84, 4, DARK) +
          `<rect x="78" y="106" width="9" height="11" rx="3" fill="#ffffff" stroke="${edge}" stroke-width="2"/>`,
      ),
  }),
  turtle: buddy({
    fur: '#8ccf6f',
    light: '#f0e2a8',
    back: (edge) => oval(100, 148, 66, 46, '#5a8f4a', edge, 4),
    ears: (edge) => path('M84 38Q100 14 116 38z', '#8ccf6f', edge, 4),
    marks: (edge) => path('M100 134v46M78 148h44M78 164h44', 'none', edge, 3),
  }),
  owl: buddy({
    fur: '#b98a5a',
    light: '#f0dcb8',
    beak: true,
    back: (edge) => wing('#8a5a34', edge),
    ears: (edge) => both(path('M54 62L42 14 90 36z', '#b98a5a', edge, 4)),
    marks: (edge) => both(dot(78, 66, 23, '#f0dcb8', edge)) + beak(edge),
  }),
  penguin: buddy({
    fur: '#4b5a80',
    light: '#ffffff',
    beak: true,
    back: (edge) => wing('#4b5a80', edge),
    ears: (edge) => path('M88 40Q84 18 98 12q0 12 4 14 4-10 14-12-6 16-2 26z', '#4b5a80', edge, 4),
    marks: (edge) => both(dot(80, 70, 25, '#ffffff')) + beak(edge),
  }),
};
