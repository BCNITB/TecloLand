<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    children: Snippet;
    href?: string;
    onclick?: () => void;
    type?: 'button' | 'submit';
    variant?: 'primary' | 'secondary';
    size?: 'normal' | 'large';
    /** Id del texto que aclara a qué se refiere (p. ej. «Empezar» en una lista). */
    describedBy?: string;
  }
  let {
    children,
    href,
    onclick,
    type = 'button',
    variant = 'primary',
    size = 'normal',
    describedBy,
  }: Props = $props();
</script>

{#if href !== undefined}
  <a class={['button', variant, size]} {href} {onclick} aria-describedby={describedBy}>
    {@render children()}
  </a>
{:else}
  <button class={['button', variant, size]} {type} {onclick} aria-describedby={describedBy}>
    {@render children()}
  </button>
{/if}

<style>
  .button {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    min-width: var(--target);
    min-height: var(--target);
    padding: var(--space-2) var(--space-3);
    border: var(--border) solid var(--color-primary);
    border-radius: var(--radius-l);
    font-weight: 700;
    text-decoration: none;
    cursor: pointer;
    transition: transform 0.15s;
  }

  .primary {
    background: var(--color-primary);
    color: var(--color-on-primary);
  }

  .secondary {
    background: var(--color-surface);
    color: var(--color-primary);
  }

  .large {
    min-height: 3.5rem;
    padding: var(--space-2) var(--space-5);
    font-size: var(--text-l);
  }

  .button:hover {
    text-decoration: underline;
  }

  .button:active {
    transform: scale(0.97);
  }
</style>
