<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { routeHref } from '../../core/router/router';
  import { profiles, type Profile } from '../../core/storage';
  import { t } from '../../i18n';
  import Mascot from '../art/Mascot.svelte';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import DeleteDialog from '../profile/DeleteDialog.svelte';
  import { downloadText } from '../profile/download';
  import { displayName } from '../profile/labels';

  let current = $state.raw(profiles.get());
  let asking = $state(false);
  /** Perfil que se va a borrar; `null`, todos. */
  let doomed = $state.raw<Profile | null>(null);
  let exported = $state('');
  let status = $state('');

  onMount(() => profiles.subscribe((next) => (current = next)));

  function exportAll() {
    downloadText(`tecloland-${new Date().toISOString().slice(0, 10)}.json`, profiles.exportJson());
    exported = t('adults.export.done');
  }

  function ask(profile: Profile | null) {
    doomed = profile;
    status = '';
    asking = true;
  }

  async function confirm() {
    const ok = await (doomed ? profiles.remove(doomed.id) : profiles.clear());
    asking = false;
    status = t(ok ? 'adults.delete.done' : 'adults.delete.error');
    await tick();
    // El botón que abrió el diálogo puede haber desaparecido.
    if (ok) document.querySelector<HTMLElement>('main h1')?.focus();
  }
</script>

<ScreenLayout route="adults">
  <Card title={t('adults.privacy')}>
    <p>{t('adults.privacy.text')}</p>
  </Card>

  {#if current.profiles.length === 0}
    <p>{t('adults.empty')}</p>
  {:else}
    <Card title={t('adults.export')}>
      <p>{t('adults.export.text')}</p>
      <div><Button onclick={exportAll}>{t('adults.export.button')}</Button></div>
      <p role="status">{exported}</p>
    </Card>

    <Card title={t('adults.delete')}>
      <p>{t('adults.delete.text')}</p>
      <ul>
        {#each current.profiles as profile (profile.id)}
          <li>
            <span id="delete-{profile.id}">
              <Mascot id={profile.avatarId} />
              {displayName(profile)}
            </span>
            <Button variant="secondary" onclick={() => ask(profile)} describedBy="delete-{profile.id}">
              {t('adults.delete.one')}
            </Button>
          </li>
        {/each}
      </ul>
      <div>
        <Button variant="secondary" onclick={() => ask(null)}>{t('adults.delete.all')}</Button>
      </div>
    </Card>
  {/if}

  <p role="status" data-testid="delete-status">{status}</p>
  <Button variant="secondary" href={routeHref('profile')}>{t('adults.back')}</Button>

  <DeleteDialog
    bind:open={asking}
    title={t(doomed ? 'adults.delete.titleOne' : 'adults.delete.titleAll')}
    name={doomed ? displayName(doomed) : ''}
    onconfirm={confirm}
  />
</ScreenLayout>

<style>
  p {
    margin: 0;
  }

  ul {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-2);
    margin: 0;
    padding: 0;
    list-style: none;
  }

  li {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
  }
</style>
