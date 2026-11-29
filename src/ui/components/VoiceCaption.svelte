<script lang="ts">
  import { onMount } from 'svelte';
  import { voice, type VoiceEvent } from '../../core/voice';

  let event = $state.raw<VoiceEvent | null>(null);
  // Solo cuando no suena: así un lector de pantalla no lo oye dos veces.
  const caption = $derived(event?.channel === 'text' ? event : null);

  onMount(() => voice.subscribe((next) => (event = next)));
</script>

<!-- La zona existe siempre; la clave fuerza el anuncio aunque se repita el texto. -->
<div aria-live="polite" data-testid="voice-caption">
  {#if caption}
    {#key caption.id}<p>{caption.text}</p>{/key}
  {/if}
</div>

<style>
  div {
    position: sticky;
    bottom: 0;
  }

  p {
    margin: 0;
    padding: var(--space-2) var(--space-3);
    border-top: var(--border) solid var(--color-border);
    background: var(--color-surface);
    color: var(--color-text);
    font-size: var(--text-l);
    font-weight: 700;
    text-align: center;
  }

  /* El subtítulo no tapa el elemento con foco. */
  :global(html) {
    scroll-padding-bottom: 5rem;
  }
</style>
