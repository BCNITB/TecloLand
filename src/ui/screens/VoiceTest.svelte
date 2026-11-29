<script lang="ts">
  import { onMount } from 'svelte';
  import { routeHref } from '../../core/router/router';
  import { settings } from '../../core/settings';
  import { deviceVoiceName, KEY_GROUPS, keyMessage, voice, type VoiceEvent } from '../../core/voice';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';

  type GroupId = keyof typeof KEY_GROUPS;

  let event = $state.raw<VoiceEvent | null>(null);
  let device = $state<string | null>();
  const { voiceOn, screenReaderMode } = settings.get();
  const muted = !voiceOn || screenReaderMode;

  const groups = $derived(
    (Object.keys(KEY_GROUPS) as GroupId[]).map((id) => ({
      id,
      items: KEY_GROUPS[id].flatMap((key) => {
        const message = keyMessage(key);
        // Las teclas especiales no tienen símbolo: basta su nombre.
        return message ? [{ key, message, symbol: id === 'special' ? '' : key }] : [];
      }),
    })),
  );

  onMount(() => {
    void deviceVoiceName().then((name) => (device = name));
    return voice.subscribe((next) => {
      if (next) event = next;
    });
  });

  function playAll() {
    voice.stop();
    for (const { items } of groups) for (const { message } of items) void voice.say(message);
  }
</script>

<ScreenLayout route="voiceTest">
  {#if muted}
    <p>{t('voiceTest.off')}</p>
  {:else if device === undefined}
    <p>{t('voiceTest.searching')}</p>
  {:else if device === null}
    <p>{t('voiceTest.noDevice')}</p>
  {:else}
    <p>{t('voiceTest.device')} <strong>{device}</strong></p>
  {/if}

  <Card title={t('voiceTest.controls')}>
    <p>
      {t('voiceTest.last')}
      <strong data-testid="voice-last">
        {event ? `${event.text} (${t(`voiceTest.channel.${event.channel}`)})` : t('voiceTest.none')}
      </strong>
    </p>
    <div class="row">
      <Button onclick={() => void voice.repeat()}>{t('voiceTest.repeat')}</Button>
      <Button variant="secondary" onclick={() => voice.stop()}>{t('voiceTest.stop')}</Button>
      <Button variant="secondary" onclick={playAll}>{t('voiceTest.playAll')}</Button>
      <Button variant="secondary" href={routeHref('settings')}>{t('voiceTest.back')}</Button>
    </div>
  </Card>

  {#each groups as { id, items } (id)}
    <Card title={t(`voiceTest.${id}`)}>
      <ul class="row">
        {#each items as { key, message, symbol } (key)}
          <li>
            <Button variant="secondary" onclick={() => void voice.say(message, 'urgent')}>
              {#if symbol}<span class="symbol">{symbol}</span>{/if}
              {message.text}
            </Button>
          </li>
        {/each}
      </ul>
    </Card>
  {/each}
</ScreenLayout>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  .symbol {
    margin-inline-end: var(--space-2);
    font-size: var(--text-l);
  }
</style>
