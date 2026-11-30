import type { Page } from '@playwright/test';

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
