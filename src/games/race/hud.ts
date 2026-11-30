import type { Scene } from 'phaser';
import { toColor } from '../shared/GameScene';
import type { GameLook } from '../types';

const LIGHTS = { x: 590, y: 40 } as const;
const DIAL = { x: 735, y: 48, radius: 30 } as const;
const MAP = { from: 40, to: 760, y: 308 } as const;
const RED = 0xe53935;
const GREEN = 0x2fbf5b;
const OFF = 0x4a4d57;

/** Semáforo de salida: luces que se apagan una a una con su número; al final, verde con flecha. */
export function createLights(scene: Scene, look: GameLook) {
  const style = { fontFamily: look.font, fontSize: 34, fontStyle: 'bold', color: look.line };
  const box = scene.add
    .rectangle(0, 0, 140, 46, 0x23242b)
    .setStrokeStyle(3, toColor(look.palette.edge))
    .setRounded(14);
  const bulbs = [-42, 0, 42].map((x) => scene.add.circle(x, 0, 15, OFF).setStrokeStyle(3, 0xffffff));
  const plate = scene.add.circle(0, 52, 26, toColor(look.paper)).setStrokeStyle(3, toColor(look.line));
  const digit = scene.add.text(0, 52, '', style).setOrigin(0.5);
  const arrow = scene.add.triangle(3, 52, 0, 0, 24, 14, 0, 28, toColor(look.line));
  const all = scene.add.container(LIGHTS.x, LIGHTS.y, [box, ...bulbs, plate, digit, arrow]);
  let shown = -1;

  return {
    /** Luces rojas que quedan; 0, verde. */
    show(left: number) {
      if (left === shown) return;
      shown = left;
      bulbs.forEach((bulb, index) => bulb.setFillStyle(left === 0 ? GREEN : index < left ? RED : OFF));
      digit.setText(left === 0 ? '' : String(left));
      arrow.setVisible(left === 0);
    },
    hide() {
      all.setVisible(false);
    },
  };
}

/** Velocímetro: una marca por marcha y la aguja. */
export function createDial(scene: Scene, look: GameLook) {
  const { x, y, radius } = DIAL;
  const line = toColor(look.line);
  const style = { fontFamily: look.font, fontSize: 22, fontStyle: 'bold', color: look.line };
  const pen = scene.add.graphics();
  const number = scene.add.text(x, y + 20, '', style).setOrigin(0.5);

  const at = (share: number, r: number) => {
    const angle = Math.PI * (0.85 + 1.3 * share);
    return [x + Math.cos(angle) * r, y + Math.sin(angle) * r] as const;
  };

  return (speed: number, gear: number) => {
    pen
      .clear()
      .fillStyle(toColor(look.paper))
      .fillCircle(x, y, radius + 8);
    pen.lineStyle(3, line).strokeCircle(x, y, radius + 8);
    for (let mark = 0; mark < 5; mark += 1) {
      const [fromX, fromY] = at(mark / 4, radius - 6);
      const [toX, toY] = at(mark / 4, radius + 3);
      pen.lineStyle(mark < gear ? 6 : 2, line).lineBetween(fromX, fromY, toX, toY);
    }
    const [tipX, tipY] = at(Math.min(1, speed), radius - 9);
    pen.lineStyle(4, RED).lineBetween(x, y, tipX, tipY);
    if (number.text !== String(gear)) number.setText(String(gear));
  };
}

/** Recorrido: los rivales son círculos, el niño un triángulo, y la meta una barra. */
export function createMap(scene: Scene, look: GameLook) {
  const { from, to, y } = MAP;
  const line = toColor(look.line);
  const paper = toColor(look.paper);
  const pen = scene.add.graphics();
  const at = (share: number) => from + Math.min(1, share) * (to - from);

  return (progress: number, rivals: readonly number[]) => {
    pen
      .clear()
      .fillStyle(paper)
      .fillRoundedRect(from - 14, y - 9, to - from + 28, 18, 9);
    pen.lineStyle(2, line).strokeRoundedRect(from - 14, y - 9, to - from + 28, 18, 9);
    pen.lineBetween(from, y, to, y);
    pen.fillStyle(line).fillRect(to - 4, y - 7, 8, 14);
    for (const rival of rivals) {
      pen.fillStyle(paper).fillCircle(at(rival), y, 5);
      pen.strokeCircle(at(rival), y, 5);
    }
    const x = at(progress);
    pen.fillStyle(RED).fillTriangle(x - 8, y - 8, x - 8, y + 8, x + 9, y);
    pen.strokeTriangle(x - 8, y - 8, x - 8, y + 8, x + 9, y);
  };
}
