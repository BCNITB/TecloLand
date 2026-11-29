<script lang="ts" generics="T extends string | number">
  import type { Snippet } from 'svelte';

  interface Props {
    legend: string;
    /** `lang`, si el texto no está en el idioma de la interfaz. */
    options: readonly { value: T; label: string; lang?: string }[];
    value: T;
    onchange: (value: T) => void;
    /** Dibujo de cada opción; su texto va siempre al lado. */
    icon?: Snippet<[T]>;
  }
  let { legend, options, value, onchange, icon }: Props = $props();
  const name = $props.id();
</script>

<fieldset>
  <legend>{legend}</legend>
  <div class="options">
    {#each options as option (option.value)}
      <label lang={option.lang}>
        <input
          type="radio"
          {name}
          value={option.value}
          checked={option.value === value}
          onchange={() => onchange(option.value)}
        />
        {@render icon?.(option.value)}
        {option.label}
      </label>
    {/each}
  </div>
</fieldset>

<style>
  fieldset {
    min-width: 0;
    margin: 0;
    padding: 0;
    border: 0;
  }

  legend {
    padding: 0 0 var(--space-2);
    font-weight: 700;
  }

  .options {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  label {
    display: inline-flex;
    align-items: center;
    gap: var(--space-2);
    min-height: var(--target);
    padding: var(--space-1) var(--space-3);
    border: var(--border) solid var(--color-border);
    border-radius: var(--radius-m);
    cursor: pointer;
  }

  /* El botón de radio sigue visible: la elección no depende solo del color. */
  label:has(:checked) {
    border-color: var(--color-primary);
    background: var(--color-selected);
  }

  input {
    flex: none;
    width: 1.25rem;
    height: 1.25rem;
    margin: 0;
    accent-color: var(--color-primary);
  }
</style>
