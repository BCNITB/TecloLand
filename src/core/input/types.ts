export type Finger = 'pinky' | 'ring' | 'middle' | 'index' | 'thumb';
export type Hand = 'left' | 'right';
export type Level = 'base' | 'shift' | 'altGr';
export type Unsubscribe = () => void;

export interface LayoutKey {
  /** `event.code`: posición física. */
  code: string;
  /** `event.key` sin modificadores. */
  base: string;
  shift?: string;
  altGr?: string;
  /** Niveles en los que es tecla muerta. */
  dead?: Level[];
  hand: Hand;
  finger: Finger;
  row: 0 | 1 | 2 | 3 | 4;
  /** Ancho en teclas; 1 si falta. */
  width?: number;
}

export type Layout = readonly LayoutKey[];

/** Una pulsación de la secuencia que escribe un carácter. */
export interface KeyStep {
  key: LayoutKey;
  modifier?: LayoutKey;
}

/**
 * `char`: carácter ya compuesto · `named`: Intro, borrar, flechas… · `modifier`: Mayús, Bloq Mayús, Alt Gr ·
 * `dead`: acento a la espera de su letra (`key` es el acento, p. ej. «´»).
 */
export interface KeyPress {
  type: 'char' | 'named' | 'modifier' | 'dead';
  key: string;
  code: string;
  capsLock: boolean;
}
