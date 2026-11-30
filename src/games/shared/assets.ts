import type { Textures } from 'phaser';

export interface SvgAsset {
  key: string;
  /** Con `xmlns`, `width` y `height`, y sin texto dentro. */
  svg: string;
  width: number;
  height: number;
}

/** Convierte los SVG del juego abierto en texturas. Lo que falle se queda sin dibujo. */
export async function loadSvgs(textures: Textures.TextureManager, assets: readonly SvgAsset[]) {
  await Promise.all(
    assets.map(async ({ key, svg, width, height }) => {
      try {
        const image = new Image(width, height);
        image.src = `data:image/svg+xml,${encodeURIComponent(svg)}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        Object.assign(canvas, { width, height });
        canvas.getContext('2d')?.drawImage(image, 0, 0, width, height);
        if (!textures.exists(key)) textures.addCanvas(key, canvas);
      } catch {
        // La escena comprueba si la textura existe.
      }
    }),
  );
}
