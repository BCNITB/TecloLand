<script lang="ts">
  import { onMount, tick } from 'svelte';
  import { routeHref } from '../../core/router/router';
  import { settings } from '../../core/settings';
  import { AVATARS, profiles, type ProfileLook } from '../../core/storage';
  import { t, type Locale, type MessageKey } from '../../i18n';
  import Mascot from '../art/Mascot.svelte';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import OptionGroup from '../components/OptionGroup.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import Album from '../profile/Album.svelte';
  import Collection from '../profile/Collection.svelte';
  import { displayName } from '../profile/labels';
  import ProfileForm from '../profile/ProfileForm.svelte';
  import Stats from '../profile/Stats.svelte';
  import UnlockAll from '../profile/UnlockAll.svelte';

  let current = $state.raw(profiles.get());
  let form = $state<'new' | 'edit' | null>(null);
  let status = $state('');
  let buttons = $state<HTMLElement>();

  onMount(() => profiles.subscribe((next) => (current = next)));

  const active = $derived(current.active);
  const options = $derived(
    current.profiles.map((profile) => ({
      value: profile.id,
      label: displayName(profile),
    })),
  );

  function avatarOf(id: string) {
    return current.profiles.find((profile) => profile.id === id)?.avatarId ?? AVATARS[0];
  }

  /** Se dice cuando ya está guardado: hasta entonces, recargar lo perdería. */
  async function announce(key: MessageKey) {
    await profiles.saved();
    const now = profiles.get().active;
    status = now ? `${t(key)} ${displayName(now)}` : '';
  }

  /** El formulario desaparece: el foco vuelve al botón que lo abrió. */
  async function close() {
    const index = form === 'edit' ? 1 : 0;
    form = null;
    await tick();
    const all = buttons?.querySelectorAll('button');
    (all?.[index] ?? all?.[0])?.focus();
  }

  function save(look: ProfileLook, locale: Locale) {
    if (form === 'edit' && active) {
      profiles.edit(active.id, look);
      settings.set({ locale });
      void announce('profile.saved');
    } else {
      profiles.create(look, locale);
      void announce('profile.created');
    }
    void close();
  }

  function select(id: string) {
    profiles.select(id);
    void announce('profile.selected');
  }
</script>

<ScreenLayout route="profile">
  <div role="status">
    {#if !current.persistent}<p>{t('profile.notSaved')}</p>{/if}
  </div>

  <Card title={t('profile.who')}>
    {#if form}
      <ProfileForm
        initial={form === 'edit' && active ? active : { alias: '', avatarId: AVATARS[0] }}
        onsave={save}
        oncancel={close}
      />
    {:else}
      {#if active}
        <OptionGroup legend={t('profile.choose')} {options} value={active.id} onchange={select}>
          {#snippet icon(id)}
            <Mascot id={avatarOf(id)} />
          {/snippet}
        </OptionGroup>
      {:else}
        <p>{t('profile.none')}</p>
      {/if}
      <div class="row" bind:this={buttons}>
        <Button variant={active ? 'secondary' : 'primary'} onclick={() => (form = 'new')}>
          {t('profile.new')}
        </Button>
        {#if active}
          <Button variant="secondary" onclick={() => (form = 'edit')}>{t('profile.edit')}</Button>
        {/if}
      </div>
    {/if}
    <p role="status" data-testid="profile-status">{status}</p>
  </Card>

  {#if active}
    <Collection rewards={active.rewards} />
    <Album creatures={active.rewards.creatures} />
    <Stats profile={active} />
    {#key active.id}<UnlockAll profile={active} />{/key}
  {/if}

  <Button variant="secondary" href={routeHref('adults')}>{t('profile.adults')}</Button>
</ScreenLayout>

<style>
  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }

  p {
    margin: 0;
  }
</style>
