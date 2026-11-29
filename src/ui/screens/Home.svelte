<script lang="ts">
  import { routeHref } from '../../core/router/router';
  import { profiles } from '../../core/storage';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import { avatarEmoji, displayName } from '../profile/labels';

  const active = profiles.get().active;
</script>

<ScreenLayout route="home">
  <Button href={routeHref('lessons')} size="large">{t('home.start')}</Button>
  {#if active}
    <p>
      {t('home.playing')}
      <span aria-hidden="true">{avatarEmoji(active.avatarId)}</span>
      <strong>{displayName(active)}</strong>
    </p>
    <Button href={routeHref('profile')} variant="secondary">{t('home.change')}</Button>
  {/if}
</ScreenLayout>
