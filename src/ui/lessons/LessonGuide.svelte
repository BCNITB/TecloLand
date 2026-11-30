<script lang="ts">
  import type { Mood } from '../art/face';
  import Mascot from '../art/Mascot.svelte';
  import { guideId } from '../profile/labels';

  let { mood, feedback, mascot = true }: { mood: Mood; feedback: string; mascot?: boolean } = $props();
</script>

<!-- Se oye por la voz; aquí solo se ve. -->
<div class="guide" aria-hidden="true">
  {#if mascot}<Mascot id={guideId()} {mood} size="4rem" />{/if}
  <p class="feedback" data-testid="lesson-feedback">{feedback}</p>
</div>

<style>
  .guide {
    display: flex;
    align-items: center;
    gap: var(--space-2);
  }

  /* Altura reservada: lo de debajo no salta al aparecer el texto. */
  .feedback {
    min-height: 1.5em;
    margin: 0;
    font-size: var(--text-l);
    font-weight: 700;
  }
</style>
