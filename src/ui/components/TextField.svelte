<script lang="ts">
  interface Props {
    label: string;
    value: string;
    help?: string;
    /** Qué corregir; se lee al volver al campo. */
    error?: string;
    maxlength?: number;
  }
  let { label, value = $bindable(), help, error, maxlength }: Props = $props();
  const id = $props.id();
  let input: HTMLInputElement;
  const described = $derived(
    [help && `${id}-help`, error && `${id}-error`].filter(Boolean).join(' ') || undefined,
  );

  export function focus() {
    input.focus();
  }
</script>

<div>
  <label for={id}>{label}</label>
  <input
    {id}
    type="text"
    autocomplete="off"
    spellcheck="false"
    {maxlength}
    aria-describedby={described}
    aria-invalid={error ? true : undefined}
    bind:value
    bind:this={input}
  />
  {#if help}<p id="{id}-help">{help}</p>{/if}
  {#if error}<p id="{id}-error">{error}</p>{/if}
</div>

<style>
  div {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-1);
  }

  label {
    font-weight: 700;
  }

  input {
    width: 100%;
    max-width: 24rem;
    min-height: var(--target);
    padding: var(--space-1) var(--space-3);
    border: var(--border) solid var(--color-border);
    border-radius: var(--radius-m);
    background: var(--color-bg);
    color: var(--color-text);
  }

  p {
    margin: 0;
  }
</style>
