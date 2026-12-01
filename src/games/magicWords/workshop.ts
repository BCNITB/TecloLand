import type { GameObjects, Scene } from 'phaser';
import type { SvgAsset } from '../shared/assets';
import { toColor } from '../shared/GameScene';
import { WORLD } from '../shared/layout';
import { createParallax } from '../shared/parallax';
import { asset, at, dot, path } from '../shared/svg';
import type { GamePalette } from '../types';

/** Potencias de dos: las capas se repiten por los lados. */
const LAYER = { width: 1024, height: 256 } as const;
const BENCH = { width: 300, height: 60 } as const;
const SHELF = { width: 290, height: 40 } as const;
const COG = 110;
const WOOD = '#b98a5a';
const DRIFT = 9; // px/s
const JOY_MS = 900;

const CLOUD = 'M0 0h130a30 30 0 0 0 0-60a45 45 0 0 0-85-12a36 36 0 0 0-45 72z';
const COGS = [
  { x: 652, y: 70, scale: 0.8, turn: 0.012 },
  { x: 728, y: 122, scale: 0.55, turn: -0.018 },
] as const;

function hills(color: string, edge: string): string {
  const points = Array.from({ length: 67 }, (_, index) => {
    const x = (index - 1) * 16;
    return `${x} ${(150 + 26 * Math.sin((x / LAYER.width) * 6 * Math.PI)).toFixed(1)}`;
  });
  return path(`M${points.join('L')}V280H-16z`, color, edge);
}

function cog(color: string, edge: string): string {
  const teeth = Array.from(
    { length: 8 },
    (_, index) =>
      `<rect x="43" y="2" width="24" height="30" rx="5" fill="${color}" stroke="${edge}" stroke-width="4" transform="rotate(${index * 45} 55 55)"/>`,
  );
  return teeth.join('') + dot(55, 55, 38, color, edge, 4) + dot(55, 55, 14, edge);
}

/** Con alto contraste, todo negro y solo el contorno. */
export function workshopAssets(palette: GamePalette, highContrast: boolean): SvgAsset[] {
  const { cloud, mid, edge, sparks } = palette;
  const wood = highContrast ? '#000000' : WOOD;
  const [, yellow = edge, blue = edge] = sparks;
  return [
    asset(
      'magic-clouds',
      LAYER.width,
      LAYER.height,
      [
        [60, 110],
        [420, 170],
        [760, 120],
      ]
        .map(([x = 0, y = 0]) => at(x, y, path(CLOUD, cloud, highContrast ? edge : cloud), 0.8))
        .join(''),
    ),
    asset('magic-hills', LAYER.width, LAYER.height, hills(mid, edge)),
    asset(
      'magic-bench',
      BENCH.width,
      BENCH.height,
      path('M40 24v34h26V24zM234 24v34h26V24z', wood, edge, 4) + path('M10 4h280v22H10z', wood, edge, 4),
    ),
    asset(
      'magic-shelf',
      SHELF.width,
      SHELF.height,
      path('M36 14v24l20-24zM254 14v24l-20-24z', wood, edge, 4) + path('M4 2h282v14H4z', wood, edge, 4),
    ),
    ...[yellow, blue].map((color, index) =>
      asset(`magic-cog-${index}`, COG, COG, cog(highContrast ? '#000000' : color, edge)),
    ),
  ];
}

/** Taller al aire libre: nubes, colinas, engranajes, estantería y banco. Con poco movimiento, quieto. */
export function createWorkshop(scene: Scene, palette: GamePalette, reduced: boolean) {
  const { width, height } = WORLD;
  let joy = 0;

  scene.add.rectangle(0, 0, width, height, toColor(palette.sky)).setOrigin(0);
  const sky = createParallax(
    scene,
    [{ texture: 'magic-clouds', speed: 1, y: -30, height: LAYER.height, optional: true }],
    width,
    reduced,
  );
  const land = createParallax(
    scene,
    [{ texture: 'magic-hills', speed: 1, y: height - LAYER.height + 60, height: LAYER.height }],
    width,
    reduced,
  );
  const put = (key: string, x: number, y: number): GameObjects.Image[] =>
    scene.textures.exists(key) ? [scene.add.image(x, y, key)] : [];
  const cogs = COGS.flatMap(({ x, y, scale, turn }, index) =>
    put(`magic-cog-${index}`, x, y).map((body) => ({ body: body.setScale(scale), turn })),
  );
  put('magic-shelf', 156, 296);
  put('magic-bench', 400, 302);

  return {
    /** De 0 a 1: lo contentas que están las criaturas. */
    get joy() {
      return joy;
    },
    update(delta: number) {
      if (reduced) return;
      joy = Math.max(0, joy - delta / JOY_MS);
      sky.advance((DRIFT * delta) / 1000);
      land.advance((DRIFT * delta * (0.3 + joy * 4)) / 1000);
      for (const { body, turn } of cogs) body.angle += turn * delta * (1 + joy * 5);
    },
    /** Los engranajes se aceleran y las criaturas bailan. */
    cheer() {
      joy = 1;
    },
    simplify() {
      sky.simplify();
    },
  };
}
