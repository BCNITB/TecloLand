<script lang="ts">
  import { tick } from 'svelte';
  import { getLocale, t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import Dialog from '../components/Dialog.svelte';
  import TextField from '../components/TextField.svelte';

  interface Props {
    open: boolean;
    title: string;
    /** Perfil que se borra; vacío si son todos. */
    name: string;
    onconfirm: () => void;
  }
  let { open = $bindable(), title, name, onconfirm }: Props = $props();

  let typed = $state('');
  let mismatch = $state(false);
  let field = $state<TextField>();

  $effect(() => {
    if (!open) return;
    typed = '';
    mismatch = false;
  });

  // Escribir la palabra evita borrados sin querer.
  async function confirm() {
    mismatch = typed.trim().toLocaleUpperCase(getLocale()) !== t('adults.delete.word');
    if (!mismatch) return onconfirm();
    await tick(); // el error ya está enlazado al campo cuando llega el foco
    field?.focus();
  }
</script>

<Dialog bind:open {title}>
  {#if name !== ''}<p><strong>{name}</strong></p>{/if}
  <p>{t('adults.delete.warning')}</p>
  <TextField
    bind:this={field}
    bind:value={typed}
    label={t('adults.delete.type')}
    error={mismatch ? t('adults.delete.mismatch') : undefined}
  />
  {#snippet actions()}
    <Button onclick={() => (open = false)}>{t('adults.delete.cancel')}</Button>
    <Button variant="secondary" onclick={confirm}>{t('adults.delete.confirm')}</Button>
  {/snippet}
</Dialog>
