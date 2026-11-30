<script lang="ts">
  import type { Snippet } from 'svelte';
  import type { AvatarId } from '../../core/storage';
  import type { Mood } from './face';
  import Mascot from './Mascot.svelte';

  let { id, mood, children }: { id: AvatarId; mood: Mood; children: Snippet } = $props();
</script>

<!-- La mascota guía con lo que dice. -->
<div class="guide">
  <Mascot {id} {mood} size="min(9rem, 40vw)" animated />
  <div class="bubble">{@render children()}</div>
</div>

<style>
  .guide {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
    margin-block: var(--space-3);
  }

  .bubble {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-2);
    flex: 1 1 12rem;
    min-width: 0;
    padding: var(--space-3) var(--space-4);
    border: var(--border) solid var(--color-border);
    border-radius: var(--radius-l);
    background: var(--color-surface);
    font-size: var(--text-l);
  }

  .bubble :global(:where(h2, p, dl)) {
    margin: 0;
  }
</style>
