import type { GameObjects, Scene } from 'phaser';
import type { GameLook } from '../types';
import type { SvgAsset } from './assets';
import type { Motion } from './motion';

export const MASCOT_MOODS = ['idle', 'celebrate', 'encourage', 'surprise', 'wink'] as const;
export type MascotMood = (typeof MASCOT_MOODS)[number];

/** Tamaño del SVG que da `look.mascot`. */
export const MASCOT_SIZE = { width: 264, height: 224 } as const;

const MOOD_MS = 1500;
const WINK_EVERY_MS = 6000;
const WINK_MS = 400;

const keyOf = (mood: MascotMood) => `mascot-${mood}`;

export function mascotAssets(look: GameLook): SvgAsset[] {
  return MASCOT_MOODS.map((mood) => ({ key: keyOf(mood), svg: look.mascot(mood), ...MASCOT_SIZE }));
}

export type Mascot = ReturnType<typeof createMascot>;

/** Mascota que reacciona y vuelve sola al reposo, donde de vez en cuando guiña. */
export function createMascot(scene: Scene, motion: Motion, x: number, y: number, scale: number) {
  let image: GameObjects.Image | undefined;
  let mood: MascotMood = 'idle';
  let left = WINK_EVERY_MS;

  function show(next: MascotMood, ms: number) {
    mood = next;
    left = ms;
    if (image && scene.textures.exists(keyOf(next))) image.setTexture(keyOf(next));
  }

  if (scene.textures.exists(keyOf('idle'))) {
    image = scene.add.image(x, y, keyOf('idle')).setOrigin(0.5, 1).setScale(scale);
    motion.loop(image, { scaleY: scale * 1.03 }, 1400);
  }

  return {
    react(next: Exclude<MascotMood, 'idle'>) {
      show(next, MOOD_MS);
      if (!image || motion.reduced || next === 'wink') return;
      motion.to(image, { y: { from: y - 24, to: y } }, { ms: 500, ease: 'Bounce.Out' });
    },
    update(delta: number) {
      left -= delta;
      if (left > 0) return;
      // Con poco movimiento no guiña sola.
      if (mood === 'idle' && !motion.reduced) show('wink', WINK_MS);
      else show('idle', WINK_EVERY_MS);
    },
  };
}
