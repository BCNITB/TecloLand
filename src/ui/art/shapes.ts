/** Trazo de un dibujo en un lienzo de 100 × 100. Sin `fill`, solo línea. */
export interface Shape {
  d: string;
  fill?: string;
  /** Grosor de la línea; 0 la quita. */
  line?: number;
}

export type Drawing = readonly Shape[];

export const INK = '#2b2b33';

export function oval(cx: number, cy: number, rx: number, ry = rx): string {
  return `M${cx - rx} ${cy}a${rx} ${ry} 0 1 0 ${2 * rx} 0a${rx} ${ry} 0 1 0 ${-2 * rx} 0z`;
}

export function box(x: number, y: number, width: number, height: number, r: number): string {
  const w = width - 2 * r;
  const h = height - 2 * r;
  const corner = (dx: number, dy: number) => `a${r} ${r} 0 0 1 ${dx} ${dy}`;
  return `M${x + r} ${y}h${w}${corner(r, r)}v${h}${corner(-r, r)}h${-w}${corner(-r, -r)}v${-h}${corner(r, -r)}z`;
}

/** El mismo trazo a los dos lados: el dibujo es simétrico. */
export function both(shape: (side: -1 | 1) => Shape): Shape[] {
  return [shape(-1), shape(1)];
}
