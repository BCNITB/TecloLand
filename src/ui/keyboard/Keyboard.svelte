<script lang="ts">
  import { ES_LAYOUT, type KeyStep, type LayoutKey } from '../../core/input';
  import { isLetterKey, keyCaption, stepKeys } from './labels';

  /** `step`: pulsación que toca ahora. */
  let { step }: { step: KeyStep | null } = $props();

  const UNITS = 4; // columnas por tecla
  const COLUMNS = 15 * UNITS;
  const targets = $derived(step ? stepKeys(step).map((key) => key.code) : []);

  /** Posición en la rejilla; Intro ocupa dos filas al final. */
  function place(layout: readonly LayoutKey[]) {
    const next = [1, 1, 1, 1, 1];
    return layout.map((key) => {
      const span = (key.width ?? 1) * UNITS;
      const enter = key.code === 'Enter';
      const column = enter ? COLUMNS + 1 - span : (next[key.row] ?? 1);
      next[key.row] = column + span;
      return { key, area: `${key.row + 1} / ${column} / span ${enter ? 2 : 1} / span ${span}` };
    });
  }
  const placed = place(ES_LAYOUT);
</script>

<!-- Solo visual: el texto de FingerHint dice lo mismo a los lectores de pantalla. -->
<div class="wrap" aria-hidden="true" data-testid="keyboard">
  <div class="keys">
    {#each placed as { key, area } (key.code)}
      {@const caption = keyCaption(key)}
      <span
        class={['key', key.finger, { target: targets.includes(key.code), caption }]}
        style:grid-area={area}
        data-code={key.code}
      >
        {#if caption}
          {caption}
        {:else if isLetterKey(key)}
          <b>{key.shift}</b>
        {:else}
          <span>{key.shift}</span><b>{key.base}</b>
        {/if}
        {#if key.altGr}<small>{key.altGr}</small>{/if}
        {#if key.code === 'KeyF' || key.code === 'KeyJ'}<i></i>{/if}
      </span>
    {/each}
  </div>
</div>

<style>
  .wrap {
    container-type: inline-size;
  }

  /* Todo en cqw: el teclado cabe siempre entero, sin desplazamiento horizontal. */
  .keys {
    display: grid;
    grid-template-columns: repeat(60, minmax(0, 1fr));
    grid-auto-rows: 6cqw;
    font-size: 2.1cqw;
    line-height: 1.1;
  }

  .key {
    position: relative;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    min-width: 0;
    margin: 0.2cqw;
    border: 0.2cqw solid var(--color-border);
    border-bottom: 0.7cqw solid var(--finger);
    border-radius: 0.8cqw;
    background: var(--color-surface);
    color: var(--color-text);
    white-space: nowrap;
    overflow-wrap: normal;
  }

  .caption {
    font-size: 1.5cqw;
  }

  small {
    position: absolute;
    right: 0.4cqw;
    bottom: 0;
    font-size: 1.4cqw;
  }

  /* Relieve de la F y la J. */
  i {
    position: absolute;
    bottom: 0.3cqw;
    width: 35%;
    border-bottom: 0.3cqw solid currentColor;
  }

  /* El trazo distingue el dedo sin depender del color. */
  .pinky {
    --finger: var(--finger-pinky);
    border-bottom-style: solid;
  }

  .ring {
    --finger: var(--finger-ring);
    border-bottom-style: dashed;
  }

  .middle {
    --finger: var(--finger-middle);
    border-bottom-style: dotted;
  }

  .index {
    --finger: var(--finger-index);
    border-bottom-style: double;
  }

  .thumb {
    --finger: var(--finger-thumb);
    border-bottom-style: ridge;
  }

  .target {
    z-index: 1;
    border-color: var(--color-primary);
    background: var(--color-primary);
    color: var(--color-on-primary);
    outline: 0.5cqw solid var(--color-text);
    outline-offset: 0.1cqw;
    transform: scale(1.08);
    transition: transform 0.15s;
  }
</style>
