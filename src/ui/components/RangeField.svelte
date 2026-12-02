<script lang="ts">
  import type { Snippet } from 'svelte';
  import { t } from '../../i18n';

  interface Props {
    label: string;
    value: number;
    range: { min: number; max: number; step: number };
    onchange: (value: number) => void;
    /** Muestra del valor. Con ella, al arrastrar, el cambio se aplica al soltar. */
    preview?: Snippet<[number]>;
  }
  let { label, value, range, onchange, preview }: Props = $props();
  const id = $props.id();
  let draft = $state<number | null>(null);
  const shown = $derived(draft ?? value);
  const text = $derived(t('common.percent', { value: Math.round(shown * 100) }));

  function input(next: number) {
    if (preview) draft = next;
    else onchange(next);
  }

  // Con el teclado llega en cada pulsación; con el puntero, al soltar.
  function commit(next: number) {
    if (!preview) return;
    draft = null;
    onchange(next);
  }
</script>

<div>
  <label for={id}>{label}</label>
  <span aria-hidden="true">{text}</span>
  <input
    {id}
    type="range"
    min={range.min}
    max={range.max}
    step={range.step}
    value={shown}
    aria-valuetext={text}
    oninput={(event) => input(event.currentTarget.valueAsNumber)}
    onchange={(event) => commit(event.currentTarget.valueAsNumber)}
  />
  {@render preview?.(shown)}
</div>

<style>
  div {
    display: grid;
    grid-template-columns: minmax(0, 1fr) auto;
    gap: var(--space-1) var(--space-3);
    max-width: 30rem;
    font-weight: 700;
  }

  input {
    grid-column: 1 / -1;
    width: 100%;
    min-height: var(--target);
    margin: 0;
    accent-color: var(--color-primary);
  }
</style>
