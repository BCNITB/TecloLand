<script lang="ts">
  import { profiles, type Profile } from '../../core/storage';
  import { t, type MessageKey } from '../../i18n';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import Dialog from '../components/Dialog.svelte';

  let { profile }: { profile: Profile } = $props();
  let asking = $state(false);
  let status = $state<MessageKey | null>(null);

  async function change(unlockedAll: boolean) {
    asking = false;
    status = null;
    profiles.setUnlockedAll(profile.id, unlockedAll);
    await profiles.saved();
    // Pueden haber vuelto a pulsar mientras se guardaba: vale lo último.
    status = profile.unlockedAll ? 'profile.unlock.done' : 'profile.unlock.undone';
  }

  function press() {
    if (profile.unlockedAll) void change(false);
    else asking = true;
  }
</script>

<Card title={t('profile.unlock')}>
  <p>{t(profile.unlockedAll ? 'profile.unlock.all' : 'profile.unlock.normal')}</p>
  <!-- Un solo botón que cambia de texto: conserva el foco. -->
  <Button variant="secondary" onclick={press}>
    {t(profile.unlockedAll ? 'profile.unlock.restore' : 'profile.unlock.button')}
  </Button>
  <p role="status" data-testid="unlock-status">{status ? t(status) : ''}</p>
</Card>

<Dialog bind:open={asking} title={t('profile.unlock.title')}>
  <p>{t('profile.unlock.text')}</p>
  {#snippet actions()}
    <Button variant="secondary" onclick={() => (asking = false)}>{t('profile.unlock.cancel')}</Button>
    <Button onclick={() => void change(true)}>{t('profile.unlock.confirm')}</Button>
  {/snippet}
</Dialog>

<style>
  p {
    margin: 0;
  }
</style>
