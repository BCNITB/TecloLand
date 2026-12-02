<script lang="ts">
  import { onMount } from 'svelte';
  import { routeHref, type Route } from '../../core/router/router';
  import { settings } from '../../core/settings';
  import { clipMessage, deviceVoiceName, subscribeDeviceVoices, voice } from '../../core/voice';
  import { t } from '../../i18n';
  import Button from './Button.svelte';
  import Dialog from './Dialog.svelte';
  import VoiceSteps from './VoiceSteps.svelte';

  interface Props {
    route: Route;
  }
  let { route }: Props = $props();

  /** Aquí se escribe o se juega: el aviso espera. */
  const BUSY: readonly Route[] = ['lesson', 'game', 'keyTest', 'gameDemo'];

  let current = $state.raw(settings.get());
  let open = $state(false);
  let result = $state<'found' | 'none' | null>(null);

  onMount(() => settings.subscribe((next) => (current = next)));

  // Una vez por perfil e idioma; con la voz apagada o con lector de pantalla no hace falta.
  $effect(() => {
    const { locale, voiceOn, screenReaderMode, voiceNotices } = current;
    if (open || BUSY.includes(route) || !voiceOn || screenReaderMode) return;
    if (voiceNotices.includes(locale)) return;
    let stale = false;
    void deviceVoiceName().then((name) => {
      if (stale || name !== null) return;
      result = null;
      open = true;
      settings.set({ voiceNotices: [...voiceNotices, locale] });
    });
    return () => (stale = true);
  });

  async function check(asked: boolean) {
    const found = (await deviceVoiceName()) !== null;
    if (!open || result === 'found') return;
    if (found) {
      result = 'found';
      void voice.say(clipMessage('ui.sample'), 'urgent');
    } else if (asked) result = 'none';
  }

  // Si la voz aparece sola (hay navegadores que tardan en cargarlas), se dice.
  $effect(() => (open ? subscribeDeviceVoices(() => void check(false)) : undefined));
</script>

<Dialog bind:open title={t('voiceHelp.title')}>
  <p>{t('voiceHelp.text')}</p>
  <VoiceSteps />
  <p role="status">
    {#if result}{t(`voiceHelp.${result}`)}{/if}
  </p>
  {#snippet actions()}
    {#if result === 'found'}
      <Button onclick={() => (open = false)}>{t('voiceHelp.done')}</Button>
    {:else}
      <Button onclick={() => void check(true)}>{t('voiceHelp.check')}</Button>
      <Button variant="secondary" onclick={() => (open = false)}>{t('voiceHelp.skip')}</Button>
      {#if route !== 'settings'}
        <Button variant="secondary" href={routeHref('settings')} onclick={() => (open = false)}>
          {t('voiceHelp.settings')}
        </Button>
      {/if}
    {/if}
  {/snippet}
</Dialog>
