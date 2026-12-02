<script lang="ts">
  import type { Snippet } from 'svelte';

  interface Props {
    open: boolean;
    title: string;
    children: Snippet;
    actions: Snippet;
  }
  let { open = $bindable(), title, children, actions }: Props = $props();
  const id = $props.id();
  let dialog: HTMLDialogElement;

  // El diálogo nativo encierra el foco, cierra con Escape y devuelve el foco al cerrar.
  $effect(() => {
    if (open && !dialog.open) dialog.showModal();
    else if (!open && dialog.open) dialog.close();
  });

  // `close` llega tarde: puede haberse vuelto a abrir. Por eso Escape se atiende ya en `cancel`.
  function onclose() {
    if (!dialog.open) open = false;
  }
</script>

<dialog
  bind:this={dialog}
  aria-labelledby="{id}-title"
  aria-describedby="{id}-text"
  oncancel={() => (open = false)}
  {onclose}
>
  <h2 id="{id}-title">{title}</h2>
  <div id="{id}-text">{@render children()}</div>
  <div class="actions">{@render actions()}</div>
</dialog>

<style>
  dialog {
    max-width: min(32rem, calc(100vw - 2 * var(--space-3)));
    padding: var(--space-4);
    border: var(--border) solid var(--color-border);
    border-radius: var(--radius-l);
    background: var(--color-surface);
    color: var(--color-text);
  }

  dialog::backdrop {
    background: rgb(0 0 0 / 60%);
  }

  h2 {
    margin: 0;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
    margin-top: var(--space-4);
  }
</style>
