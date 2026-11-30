import { AUTO, Game, Scale } from 'phaser';
import type { GameScene } from './shared/GameScene';
import type { GameAdapter, GameOptions } from './types';

/** Monta una escena sin sonido ni entrada propios: no toca el teclado, el foco ni el ratón. */
export function createGame(
  scene: GameScene,
  { session }: GameOptions,
  size: { width: number; height: number },
): GameAdapter {
  let game: Game | null = null;
  let unsubscribe: (() => void) | null = null;

  return {
    mount(parent) {
      game = new Game({
        type: AUTO,
        parent,
        scene,
        transparent: true,
        banner: false,
        audio: { noAudio: true },
        input: { keyboard: false, mouse: false, touch: false, gamepad: false },
        scale: { mode: Scale.FIT, autoCenter: Scale.CENTER_HORIZONTALLY, ...size },
      });
      unsubscribe = session.subscribe((event) => scene.handle(event));
    },
    pause(paused) {
      scene.setPaused(paused);
    },
    start() {
      scene.begin();
    },
    stats: () => scene.stats(),
    destroy() {
      scene.close();
      unsubscribe?.();
      game?.destroy(true);
      game = null;
    },
  };
}
