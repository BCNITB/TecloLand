import type { CarId } from '../core/rewards/cars';
import type { Session } from '../core/lessons';
import type { CatchTheme } from './catch/model';
import type { Spell } from './magicWords/model';
import type { RaceState } from './race/model';
import type { AgeLevel } from './shared/difficulty';
import type { MascotMood } from './shared/mascot';
import type { Quality } from './shared/quality';

/** Colores del mundo, ya resueltos para el tema. */
export interface GamePalette {
  sky: string;
  cloud: string;
  far: string;
  mid: string;
  near: string;
  /** Contorno de las formas: en alto contraste es lo que las distingue. */
  edge: string;
  sparks: readonly string[];
}

/** Aspecto ya resuelto por la UI: los juegos no leen CSS ni ajustes. */
export interface GameLook {
  font: string;
  /** Color de los detalles sobre el fondo. */
  line: string;
  /** Color del texto sobre la pieza. */
  ink: string;
  /** Fondo de la pastilla, con las letras en `line`. */
  paper: string;
  palette: GamePalette;
  highContrast: boolean;
  objectScale: number;
  /** Aro alrededor del globo que toca. */
  targetRing: boolean;
  /** Coche elegido para Carrera. */
  car: CarId;
  /** Escenario elegido para Lluvia mágica. */
  catchTheme: CatchTheme;
  reducedMotion: boolean;
  /** Rótulo y color de la pieza de un `event.key`. */
  piece(key: string): { label: string; color: string };
  /** SVG de la mascota guía. */
  mascot(mood: MascotMood): string;
}

export interface GameOptions {
  session: Session;
  look: GameLook;
  /** Falso: modo práctica, nada se mueve por tiempo. */
  timed: boolean;
  age: AgeLevel;
  /** La pieza se fue y vuelve otra igual; no cuenta como error. */
  onescape: () => void;
  /** Solo en Carrera. La lleva la interfaz: el puesto se sabe aunque falle el dibujo. */
  race?: RaceState;
  /** Solo en Taller de criaturas: el reparto de toda la sesión. */
  spells?: readonly Spell[];
  /** Velocidad de 0 a 1, para el motor. */
  onspeed?: (speed: number) => void;
}

export interface GameStats {
  fps: number;
  quality: Quality;
}

export interface GameAdapter {
  mount(parent: HTMLElement): void;
  pause(paused: boolean): void;
  /** Empieza la cuenta atrás, si el juego la tiene. */
  start(): void;
  stats(): GameStats;
  destroy(): void;
}

export type GameFactory = (options: GameOptions) => GameAdapter;
