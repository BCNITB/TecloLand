import type { Comparison, Segment } from './types';

/** Caracteres NFC: «ñ» o «á» cuentan uno aunque lleguen descompuestos. */
export function chars(text: string): string[] {
  return [...text.normalize('NFC')];
}

export interface CompareOptions {
  /** Se acabó el tiempo: el final del original que no se alcanzó no cuenta como error. */
  partial?: boolean;
}

/**
 * Alinea original y escrito por distancia de edición (O(n·m)), para que un carácter
 * de menos no convierta en error todo lo que sigue. Un segmento por carácter.
 * Empates: acierto o sustitución antes que sobrante o falta.
 */
export function compare(original: string, typed: string, options: CompareOptions = {}): Comparison {
  const a = chars(original);
  const b = chars(typed);
  const n = a.length;
  const m = b.length;
  const width = m + 1;
  const cost = new Uint32Array((n + 1) * width);
  for (let j = 0; j <= m; j++) cost[j] = j;
  for (let i = 1; i <= n; i++) {
    cost[i * width] = i;
    for (let j = 1; j <= m; j++) {
      const diagonal = cost[(i - 1) * width + j - 1]! + (a[i - 1] === b[j - 1] ? 0 : 1);
      const extra = cost[i * width + j - 1]! + 1;
      const missing = cost[(i - 1) * width + j]! + 1;
      cost[i * width + j] = Math.min(diagonal, extra, missing);
    }
  }

  const end = options.partial ? reachedEnd(cost, n, m, width) : n;
  const segments: Segment[] = [];
  let i = end;
  let j = m;
  while (i > 0 || j > 0) {
    const here = cost[i * width + j]!;
    const same = i > 0 && j > 0 && a[i - 1] === b[j - 1];
    const diagonal = i > 0 && j > 0 && here === cost[(i - 1) * width + j - 1]! + (same ? 0 : 1);
    const extra = j > 0 && here === cost[i * width + j - 1]! + 1;
    const missing = i > 0 && here === cost[(i - 1) * width + j]! + 1;
    // Desde el final: el hueco queda a la derecha («soll» → sobra la última l).
    if (diagonal && (!same || !(extra || missing))) {
      segments.push({ kind: same ? 'ok' : 'substituted', expected: a[i - 1]!, typed: b[j - 1]! });
      i--;
      j--;
    } else if (extra) {
      segments.push({ kind: 'extra', typed: b[j - 1]! });
      j--;
    } else {
      segments.push({ kind: 'missing', expected: a[i - 1]! });
      i--;
    }
  }
  segments.reverse();
  return summarize(segments, end, m);
}

/** Con tiempo agotado: hasta dónde del original llegó lo escrito (menor coste; si empata, más lejos). */
function reachedEnd(cost: Uint32Array, n: number, m: number, width: number): number {
  let best = 0;
  for (let i = 1; i <= n; i++) {
    if (cost[i * width + m]! <= cost[best * width + m]!) best = i;
  }
  return best;
}

function summarize(segments: Segment[], originalLength: number, typedLength: number): Comparison {
  let substituted = 0;
  let extra = 0;
  let missing = 0;
  for (const segment of segments) {
    if (segment.kind === 'substituted') substituted++;
    else if (segment.kind === 'extra') extra++;
    else if (segment.kind === 'missing') missing++;
  }
  return {
    segments,
    originalLength,
    typedLength,
    substituted,
    extra,
    missing,
    errors: substituted + extra + missing,
  };
}
