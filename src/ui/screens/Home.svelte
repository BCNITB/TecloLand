<script lang="ts">
  import { routeHref } from '../../core/router/router';
  import { profiles } from '../../core/storage';
  import { spokenMessage, voice } from '../../core/voice';
  import { t } from '../../i18n';
  import SpeechBubble from '../art/SpeechBubble.svelte';
  import Button from '../components/Button.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import { displayName, guideId } from '../profile/labels';

  const active = profiles.get().active;

  // La voz necesita un primer gesto: la bienvenida se escucha con un botón.
  function listen() {
    void voice.say({ ...spokenMessage('voice.ui.welcome'), repeatable: true }, 'urgent');
  }
</script>

<ScreenLayout route="home">
  <SpeechBubble id={guideId()} mood="hello">
    {#if active}
      <p>{t('home.back')}</p>
      <p>{t('home.playing')} <strong>{displayName(active)}</strong></p>
    {:else}
      <p>{t('voice.ui.welcome')}</p>
    {/if}
  </SpeechBubble>
  <div class="row">
    <Button href={routeHref('lessons')} size="large">{t('home.start')}</Button>
    {#if active}
      <Button href={routeHref('profile')} variant="secondary">{t('home.change')}</Button>
    {:else}
      <Button variant="secondary" onclick={listen}>{t('home.listen')}</Button>
    {/if}
  </div>
</ScreenLayout>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
</style>
