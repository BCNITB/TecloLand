<script lang="ts">
  import { INK, type Drawing } from './shapes';

  let { drawing, size = '2.5rem' }: { drawing: Drawing; size?: string } = $props();
</script>

<!-- Adorno: lleva siempre su nombre escrito al lado. -->
<svg viewBox="-3 -3 106 106" aria-hidden="true" focusable="false" style:width={size} style:height={size}>
  {#each drawing as { d, fill, line = 3 }, index (index)}
    <path {d} fill={fill ?? 'none'} stroke={line > 0 ? INK : 'none'} stroke-width={line} />
  {/each}
</svg>

<style>
  svg {
    flex: none;
    vertical-align: middle;
    stroke-linecap: round;
    stroke-linejoin: round;
  }

  /* En fondo oscuro, las líneas sueltas se verían mal: un halo claro las separa. */
  :global(:root:is([data-theme='dark'], [data-theme='highContrast'])) svg {
    border-radius: 25%;
    background: #f3f1ea;
  }
</style>
