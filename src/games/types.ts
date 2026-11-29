import type { Session } from '../core/lessons';

/** Aspecto ya resuelto por la UI: los juegos no leen CSS ni ajustes. */
export interface GameLook {
  font: string;
  /** Color de los detalles sobre el fondo. */
  line: string;
  /** Color del texto sobre la pieza. */
  ink: string;
  reducedMotion: boolean;
  /** Rótulo y color de la pieza de un `event.key`. */
  piece(key: string): { label: string; color: string };
}

export interface GameOptions {
  session: Session;
  look: GameLook;
  /** Falso: modo práctica, nada se mueve por tiempo. */
  timed: boolean;
  /** La pieza se fue y vuelve otra igual; no cuenta como error. */
  onescape: () => void;
}

export interface GameAdapter {
  mount(parent: HTMLElement): void;
  pause(paused: boolean): void;
  destroy(): void;
}

export type GameFactory = (options: GameOptions) => GameAdapter;
