<script lang="ts">
  import type { Snippet } from 'svelte';

  let { title, children }: { title: string; children: Snippet } = $props();
  const id = $props.id();
</script>

<section aria-labelledby={id}>
  <h2 {id}>{title}</h2>
  {@render children()}
</section>

<style>
  section {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    align-content: start;
    gap: var(--space-3);
    margin-block: var(--space-4);
    padding: var(--space-3) var(--space-4);
    border: var(--border) solid var(--color-border);
    border-top: 0.5rem solid var(--color-accent);
    border-radius: var(--radius-l);
    background: var(--color-surface);
  }

  h2 {
    margin: 0;
  }
</style>
