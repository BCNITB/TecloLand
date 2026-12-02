import { expect, type Page } from '@playwright/test';

/** Niveles de color (de 255) que no se aprecian: el borde de la letra varía uno al azar. */
const NOISE = 2;

/** Lo que se ve en el dibujo, para saber si se mueve. */
export async function frame(page: Page) {
  return (await page.getByTestId('game-stage').screenshot()).toString('base64');
}

/**
 * Espera un tramo de `ms` sin cambios y devuelve el dibujo. Admite cambios sueltos antes: el fundido de
 * entrada y la bajada de calidad de un equipo lento, que es una sola. Algo en movimiento no pasa nunca.
 */
export async function stillFrame(page: Page, ms: number): Promise<string> {
  let still = '';
  await expect(async () => {
    still = await frame(page);
    await page.waitForTimeout(ms);
    expect(await colorDistance(page, still, await frame(page))).toBeLessThanOrEqual(NOISE);
  }).toPass({ timeout: 10_000 + 4 * ms });
  return still;
}

export async function expectChange(page: Page, still: string) {
  await expect
    .poll(async () => colorDistance(page, still, await frame(page)), { timeout: 20_000 })
    .toBeGreaterThan(NOISE);
}

/** Mayor diferencia de color (0 a 255) entre dos capturas PNG en base64; 255 si cambian de tamaño. */
export function colorDistance(page: Page, before: string, after: string): Promise<number> {
  return page.evaluate(
    async (images) => {
      const decode = async (data: string) => {
        const image = new Image();
        image.src = `data:image/png;base64,${data}`;
        await image.decode();
        const canvas = document.createElement('canvas');
        canvas.width = image.width;
        canvas.height = image.height;
        const pen = canvas.getContext('2d');
        if (!pen) throw new Error('sin canvas');
        pen.drawImage(image, 0, 0);
        return pen.getImageData(0, 0, image.width, image.height);
      };
      const [a, b] = await Promise.all([decode(images.before), decode(images.after)]);
      if (a.width !== b.width || a.height !== b.height) return 255;
      let most = 0;
      a.data.forEach((value, index) => {
        most = Math.max(most, Math.abs(value - (b.data[index] ?? 0)));
      });
      return most;
    },
    { before, after },
  );
}
