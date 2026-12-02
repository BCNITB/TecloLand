<script lang="ts">
  import { onMount, type Snippet } from 'svelte';
  import { createKeyInput, ES_LAYOUT, type KeyPress } from '../../core/input';
  import { voice } from '../../core/voice';
  import { t } from '../../i18n';

  interface Props {
    label: string;
    /** Cómo se usa; por defecto, la explicación de las lecciones. */
    help?: string;
    /** Tecla que se pide: si no es el espacio, el espacio repite la voz. */
    target: string | null;
    onpress: (press: KeyPress) => void;
    /** Escape sale: quien usa la zona decide adónde va el foco. */
    onexit: () => void;
    /** Falso: el espacio se escribe siempre (pruebas de velocidad). */
    spaceRepeats?: boolean;
    /** El foco entra en la zona o sale de ella. */
    onactive?: (active: boolean) => void;
    children: Snippet;
  }
  let {
    label,
    help = t('keyboard.zoneHelp'),
    target,
    spaceRepeats = true,
    onpress,
    onexit,
    onactive,
    children,
  }: Props = $props();

  const id = $props.id();
  let zone: HTMLElement;

  export function focus() {
    zone.focus();
  }

  onMount(() => {
    const input = createKeyInput(zone, ES_LAYOUT);
    input.subscribe((press) => {
      if (press.type === 'char' && press.key === ' ' && spaceRepeats && target !== ' ') void voice.repeat();
      else onpress(press);
    });
    const onKeydown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onexit();
    };
    const onFocus = () => onactive?.(true);
    // Al desmontar también salta `blur`, en plena actualización de Svelte: se avisa después y solo si sigue.
    let mounted = true;
    const onBlur = () =>
      queueMicrotask(() => {
        if (mounted) onactive?.(false);
      });
    zone.addEventListener('keydown', onKeydown);
    zone.addEventListener('focus', onFocus);
    zone.addEventListener('blur', onBlur);
    return () => {
      mounted = false;
      zone.removeEventListener('keydown', onKeydown);
      zone.removeEventListener('focus', onFocus);
      zone.removeEventListener('blur', onBlur);
      input.destroy();
    };
  });
</script>

<p {id}>{help}</p>
<!-- svelte-ignore a11y_no_noninteractive_tabindex -->
<div class="zone" role="application" tabindex="0" aria-label={label} aria-describedby={id} bind:this={zone}>
  {@render children()}
</div>

<style>
  .zone {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
    padding: var(--space-2);
    border: var(--border) dashed var(--color-border);
    border-radius: var(--radius-m);
  }

  .zone:focus {
    outline: 0.2rem solid var(--focus-color);
    outline-offset: 0.2rem;
  }
</style>
