<script lang="ts">
  import type { KeyStep } from '../../core/input';
  import FingerHint from '../keyboard/FingerHint.svelte';
  import Hands from '../keyboard/Hands.svelte';
  import Keyboard from '../keyboard/Keyboard.svelte';

  /** `current`: índice de la pulsación que toca dentro de `steps`. */
  let { steps, current }: { steps: readonly KeyStep[]; current: number } = $props();
</script>

<FingerHint {steps} {current} />
<Keyboard step={steps[current] ?? null} />
<Hands step={steps[current] ?? null} />
