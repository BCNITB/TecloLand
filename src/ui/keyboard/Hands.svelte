<script lang="ts">
  import type { Finger, Hand, KeyStep } from '../../core/input';
  import { stepKeys } from './labels';

  let { step }: { step: KeyStep | null } = $props();

  const active = $derived(step ? stepKeys(step).map(({ hand, finger }) => `${hand}-${finger}`) : []);

  // Mano izquierda vista desde arriba; la derecha es su reflejo.
  const FINGERS: { finger: Finger; x: number; y: number; height: number }[] = [
    { finger: 'pinky', x: 4, y: 34, height: 40 },
    { finger: 'ring', x: 22, y: 16, height: 56 },
    { finger: 'middle', x: 40, y: 8, height: 62 },
    { finger: 'index', x: 58, y: 18, height: 54 },
    { finger: 'thumb', x: 80, y: 56, height: 38 },
  ];
  const HANDS: { hand: Hand; transform: string }[] = [
    { hand: 'left', transform: '' },
    { hand: 'right', transform: 'translate(220 0) scale(-1 1)' },
  ];
</script>

<!-- Solo visual: FingerHint dice lo mismo con texto. -->
<svg viewBox="0 0 220 116" aria-hidden="true" data-testid="hands">
  {#each HANDS as { hand, transform } (hand)}
    <g {transform}>
      <rect class="palm" x="4" y="66" width="70" height="46" rx="18" />
      {#each FINGERS as { finger, x, y, height } (finger)}
        {@const on = active.includes(`${hand}-${finger}`)}
        <rect
          class={['finger', finger, { on }]}
          {x}
          {y}
          width="15"
          {height}
          rx="7.5"
          transform={finger === 'thumb' ? `rotate(28 ${x} ${y})` : undefined}
          data-finger={`${hand}-${finger}`}
          data-on={on}
        />
        {#if on}
          <circle class="dot" cx={finger === 'thumb' ? x + 3 : x + 7.5} cy={y + 11} r="4" />
        {/if}
      {/each}
    </g>
  {/each}
</svg>

<style>
  svg {
    display: block;
    width: min(100%, 20rem);
    margin-inline: auto;
  }

  .palm,
  .finger {
    fill: var(--color-surface);
    stroke: var(--color-border);
    stroke-width: 2;
  }

  .finger {
    stroke: var(--finger);
    stroke-width: 3;
  }

  .on {
    fill: var(--finger);
    stroke: var(--color-text);
  }

  .dot {
    fill: var(--color-surface);
  }

  .pinky {
    --finger: var(--finger-pinky);
  }

  .ring {
    --finger: var(--finger-ring);
  }

  .middle {
    --finger: var(--finger-middle);
  }

  .index {
    --finger: var(--finger-index);
  }

  .thumb {
    --finger: var(--finger-thumb);
  }
</style>
