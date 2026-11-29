<script lang="ts">
  import { onMount } from 'svelte';
  import { AVATARS, MAX_ALIAS, type ProfileLook } from '../../core/storage';
  import { getLocale, t, type Locale } from '../../i18n';
  import Mascot from '../art/Mascot.svelte';
  import Button from '../components/Button.svelte';
  import OptionGroup from '../components/OptionGroup.svelte';
  import TextField from '../components/TextField.svelte';
  import LocaleField from './LocaleField.svelte';

  interface Props {
    initial: ProfileLook;
    onsave: (look: ProfileLook, locale: Locale) => void;
    oncancel: () => void;
  }
  let { initial, onsave, oncancel }: Props = $props();

  // Cada montaje empieza con los datos del perfil.
  // svelte-ignore state_referenced_locally
  let alias = $state(initial.alias);
  // svelte-ignore state_referenced_locally
  let avatarId = $state(initial.avatarId);
  let locale = $state(getLocale());
  let field: TextField;

  const avatars = $derived(AVATARS.map((value) => ({ value, label: t(`avatar.${value}`) })));

  function onsubmit(event: SubmitEvent) {
    event.preventDefault();
    onsave({ alias, avatarId }, locale);
  }

  onMount(() => field.focus());
</script>

<form {onsubmit}>
  <TextField
    bind:this={field}
    bind:value={alias}
    label={t('profile.alias')}
    help={t('profile.aliasHelp')}
    maxlength={MAX_ALIAS}
  />
  <OptionGroup
    legend={t('profile.avatar')}
    options={avatars}
    value={avatarId}
    onchange={(value) => (avatarId = value)}
  >
    {#snippet icon(id)}<Mascot {id} />{/snippet}
  </OptionGroup>
  <LocaleField value={locale} onchange={(value) => (locale = value)} />
  <div class="row">
    <Button type="submit">{t('profile.save')}</Button>
    <Button variant="secondary" onclick={oncancel}>{t('profile.cancel')}</Button>
  </div>
</form>

<style>
  form {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
    gap: var(--space-3);
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-2);
  }
</style>
