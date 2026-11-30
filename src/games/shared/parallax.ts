import type { Scene } from 'phaser';

const MAX_LAYERS = 4;

export interface Layer {
  /** Textura de ancho y alto potencia de dos, que encaja consigo misma por los lados. */
  texture: string;
  /** Parte del avance que le toca: cuanto más lejos, menos. */
  speed: number;
  y: number;
  height: number;
  /** Se quita en equipos lentos. */
  optional?: boolean;
}

export type Parallax = ReturnType<typeof createParallax>;

/** Fondo por capas, de la más lejana a la más cercana. Con poco movimiento no se mueve. */
export function createParallax(scene: Scene, layers: readonly Layer[], width: number, reduced: boolean) {
  const tiles = layers
    .slice(0, MAX_LAYERS)
    .filter(({ texture }) => scene.textures.exists(texture)) // sin el dibujo, se juega igual
    .map((layer) => ({
      ...layer,
      tile: scene.add.tileSprite(0, layer.y, width, layer.height, layer.texture).setOrigin(0),
    }));

  return {
    advance(px: number) {
      if (reduced) return;
      for (const { tile, speed } of tiles) if (tile.visible) tile.tilePositionX += px * speed;
    },
    simplify() {
      for (const { tile, optional } of tiles) if (optional) tile.setVisible(false);
    },
  };
}
