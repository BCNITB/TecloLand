import { dot, oval, path } from '../shared/svg';
import { both, rope, thing } from './pieces';

const YELLOW = '#ffd23f';
const GREEN = '#5fbf6b';

const round =
  (r: number, y = 104) =>
  (color: string, edge: string) =>
    dot(100, y, r, color, edge, 4);
const drawn = (d: string) => (color: string, edge: string) => path(d, color, edge, 4);

/** Puntos alrededor de un centro. */
const ring = (count: number, r: number, draw: (x: number, y: number) => string) =>
  Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * 2 * Math.PI - Math.PI / 2;
    return draw(Math.round(100 + Math.cos(angle) * r), Math.round(104 + Math.sin(angle) * r));
  }).join('');

const CLOUD = 'M50 156a34 34 0 0 1-6-66 40 40 0 0 1 66-32 36 36 0 0 1 48 36 32 32 0 0 1-8 62z';
const STAR = 'M100 22l24 50 54 8-39 38 9 54-48-26-48 26 9-54-39-38 54-8z';
const DROP = 'M100 184Q36 150 36 96q0-38 34-38 18 0 30 12 12-12 30-12 34 0 34 38 0 54-64 88z';
const LEAF = 'M100 62Q70 72 56 48q22-10 34 0Q88 30 100 20q12 10 10 28 12-10 34 0-14 24-44 14z';
const SEEDS = [
  [74, 88],
  [126, 88],
  [100, 78],
  [64, 124],
  [136, 124],
  [86, 154],
  [114, 154],
] as const;
const PUFF = '#f7a8d0';

/** Cosas y duendes: un contorno con cara, brazos y piernas. */
export const THINGS = {
  snail: thing({
    color: '#f2cf9a',
    shape: drawn('M24 116q0-34 28-34t30 34q0 34 30 34h64q12 0 12 12t-12 14H74q-50 0-50-60z'),
    eyes: [56, 112],
    back: (edge) => dot(132, 112, 48, '#c97fb0', edge, 4),
    front: (edge) => path('M132 112q0-14 14-14t14 18-28 20-32-28 34-32', 'none', edge, 5),
    arms: (edge) =>
      rope('M46 88L34 50', '#f2cf9a', edge, 6) +
      rope('M68 88l12-38', '#f2cf9a', edge, 6) +
      dot(34, 48, 9, YELLOW, edge) +
      dot(80, 48, 9, YELLOW, edge),
    marks: (edge) => path('M50 164h14M78 168h14M108 168h14M138 168h14', 'none', edge, 3),
  }),
  whale: thing({
    color: '#5aa9f0',
    shape: drawn('M22 120q0-56 72-56 60 0 72 50 4 56-70 56-74 0-74-50z'),
    eyes: [76, 114],
    back: (edge) =>
      path(
        'M154 122q20-8 16-40-22-14-28-30 22 0 36 12 4-16 20-22 2 28-12 46 2 40-24 58z',
        '#5aa9f0',
        edge,
        4,
      ),
    front: (edge) =>
      path('M30 144q40 18 108 4-10 22-50 22-44 0-58-26z', '#e4f2ff', edge, 3) +
      path('M62 156v10M82 158v10M102 156v10', 'none', edge, 2),
    arms: (edge) => path('M110 156q14 40 46 28-4-20-18-32z', '#3f86c9', edge, 4),
    marks: (edge) => path('M84 62Q80 34 58 34q-2 14 10 18M84 62q4-28 26-28 2 14-10 18', '#bfe6ff', edge, 4),
  }),
  sun: thing({
    color: YELLOW,
    shape: round(52),
    eyes: [100, 98],
    back: (edge) => ring(12, 64, (x, y) => dot(x, y, 14, '#f59a3a', edge, 4)),
    front: () => path('M66 84q8-20 28-24', 'none', '#fff5c0', 7),
    marks: (edge) =>
      path('M64 64q36-40 72 0-36-12-72 0z', '#ef5350', edge, 4) + path('M60 66h80', 'none', edge, 6),
  }),
  moon: thing({
    color: '#f4ecc2',
    shape: round(58),
    eyes: [100, 104],
    back: (edge) => both(path('M30 50l5 10 11 2-8 8 2 11-10-5-10 5 2-11-8-8 11-2z', YELLOW, edge)),
    front: () => dot(66, 140, 9, '#d9cb94') + dot(136, 142, 7, '#d9cb94') + dot(122, 156, 5, '#d9cb94'),
    marks: (edge) =>
      path('M50 74Q90 4 168 34q-22 10-18 40-50-18-100 0z', '#5a6fc0', edge, 4) +
      dot(168, 36, 11, '#ffffff', edge, 4),
  }),
  star: thing({
    color: YELLOW,
    shape: drawn(STAR),
    eyes: [100, 98],
    back: (edge) => dot(100, 102, 84, '#fff3b8', edge, 2),
    front: () => path('M98 42L84 74', 'none', '#fff5c0', 7),
    marks: (edge) =>
      both(path('M60 172l4-12 8 10z', '#ef5350', edge)) +
      path('M84 150l16 8 16-8v18l-16-8-16 8z', '#ef5350', edge),
  }),
  cloud: thing({
    color: '#e6f1ff',
    shape: drawn(CLOUD),
    eyes: [100, 104],
    back: (edge) =>
      ['#ef5350', YELLOW, '#5aa9f0']
        .map((color, index) =>
          path(
            `M${34 + index * 10} 110a${66 - index * 10} ${74 - index * 10} 0 0 1 ${132 - index * 20} 0`,
            'none',
            color,
            10,
          ),
        )
        .join('') + path('M28 110a72 80 0 0 1 144 0', 'none', edge, 3),
    front: () => path('M60 84q8-14 22-14M124 76q10 0 14 10', 'none', '#ffffff', 7),
    marks: (edge) =>
      [72, 100, 128].map((x) => path(`M${x} 164q-9 14 0 18 9-4 0-18z`, '#5aa9f0', edge)).join(''),
  }),
  strawberry: thing({
    color: '#ef5350',
    shape: drawn(DROP),
    eyes: [100, 106],
    back: (edge) => rope('M100 60q0-26 16-34', GREEN, edge, 7),
    front: () => SEEDS.map(([x, y]) => oval(x, y, 3, 5, '#ffe9a8', 'none')).join(''),
    marks: (edge) => path(LEAF, GREEN, edge, 4),
  }),
  apple: thing({
    color: '#e5484d',
    shape: drawn('M100 64q44-24 64 10 18 50-24 98-20 14-40 2-20 12-40-2-42-48-24-98 20-34 64-10z'),
    eyes: [100, 108],
    back: (edge) => rope('M100 70q0-30 12-40', '#8a5a34', edge, 8),
    front: () => path('M50 112q-2-24 12-34', 'none', '#ffb3b0', 8),
    marks: (edge) =>
      path('M106 44q18-30 48-18-8 28-48 18z', GREEN, edge, 4) + path('M112 42q16-4 30-12', 'none', edge, 2),
  }),
  spark: thing({
    color: '#ffb03f',
    shape: round(54),
    eyes: [100, 102],
    back: (edge) => path('M50 84L44 20l28 26L84 6l20 34 26-34 8 40 24-22-6 60z', '#ef5350', edge, 4),
    front: () => path('M62 92q6-22 24-28', 'none', '#ffe0a8', 7),
    marks: (edge) => path('M106 130l-20 26h14l-6 20 24-28h-14l8-18z', YELLOW, edge),
  }),
  fluff: thing({
    color: PUFF,
    shape: (color, edge) => ring(10, 46, (x, y) => dot(x, y, 22, color, edge, 4)) + dot(100, 104, 52, color),
    eyes: [100, 100],
    back: (edge) => both(rope('M78 60Q66 34 54 22', PUFF, edge, 7) + dot(52, 20, 11, '#b983d9', edge, 4)),
    front: () => [66, 100, 134].map((x) => path(`M${x - 8} 142q8 10 16 0`, 'none', '#c9609a', 4)).join(''),
    marks: (edge) =>
      path('M100 62l-24-14v26zM100 62l24-14v26z', '#b983d9', edge, 4) + dot(100, 61, 7, '#b983d9', edge),
  }),
  bubble: thing({
    color: '#7fd3e8',
    shape: round(56),
    eyes: [100, 100],
    back: (edge) =>
      path('M100 60Q92 30 100 12q8 18 0 48z', '#3f86c9', edge, 4) +
      both(path('M48 80Q18 70 10 92q18 24 40 22z', '#3f86c9', edge, 4)),
    front: () => path('M62 86q8-22 28-26', 'none', '#e8fbff', 8) + dot(62, 98, 4, '#e8fbff'),
    marks: (edge) =>
      dot(162, 48, 14, '#e8fbff', edge) + dot(176, 78, 8, '#e8fbff', edge) + dot(34, 44, 10, '#e8fbff', edge),
  }),
  scamp: thing({
    color: '#8fcf5a',
    shape: drawn('M44 112q0-58 56-58t56 58q0 54-56 54t-56-54z'),
    eyes: [100, 102],
    back: (edge) => both(path('M52 112Q22 110 4 76q36-6 56 12z', '#8fcf5a', edge, 4)),
    front: (edge) => path('M62 146q38 24 76 0l-6 16q-32 18-64 0z', '#5a8f4a', edge, 3),
    marks: (edge) =>
      path('M52 74Q70 60 80 8q44 14 68 66-48-18-96 0z', '#b983d9', edge, 4) + dot(80, 10, 9, YELLOW, edge, 4),
  }),
};
