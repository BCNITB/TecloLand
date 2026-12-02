<script lang="ts">
  import { onMount } from 'svelte';
  import type { VoiceChoice } from '../../core/settings/model';
  import { deviceVoices, subscribeDeviceVoices, type DeviceVoice } from '../../core/voice';
  import { getLocale, t } from '../../i18n';
  import Select from './Select.svelte';
  import VoiceSteps from './VoiceSteps.svelte';
  import { byLanguage } from './voiceGroups';

  interface Props {
    value: VoiceChoice | null;
    onchange: (value: VoiceChoice | null) => void;
  }
  let { value, onchange }: Props = $props();
  const adviceId = $props.id();

  let voices = $state.raw<DeviceVoice[]>();
  const chosen = $derived(value?.source === 'system' ? value.id : '');
  const absent = $derived(chosen !== '' && !voices?.some(({ id }) => id === chosen));

  const groups = $derived.by(() => {
    const options = [{ value: '', label: t('settings.voiceChoice.recommended') }];
    // La guardada sigue elegida aunque falte, por si vuelve.
    if (absent) options.push({ value: chosen, label: t('settings.voiceChoice.saved') });
    const languages = byLanguage(voices ?? [], getLocale()).map(({ language, items }) => ({
      label: t('settings.voiceChoice.group', { language }),
      options: items.map(({ id, name }) => ({ value: id, label: name })),
    }));
    return [{ label: '', options }, ...languages];
  });

  // Ni elegida ni recomendada: no habla nadie.
  const silent = $derived(
    (chosen === '' || absent) && voices?.every(({ language }) => language !== getLocale()),
  );

  onMount(() => {
    const load = () => void deviceVoices().then((list) => (voices = list));
    load();
    return subscribeDeviceVoices(load);
  });
</script>

<div>
  <Select
    label={t('settings.voiceChoice')}
    {groups}
    value={chosen}
    describedby={adviceId}
    onchange={(id) => onchange(id === '' ? null : { id, source: 'system' })}
  />
  <p class="text" id={adviceId}>{t('settings.voiceChoice.advice')}</p>
  <div role="status">
    {#if silent}
      <p class="text">{t('voiceTest.noDevice')}</p>
      <VoiceSteps />
    {:else if voices && absent}
      <p class="text">{t('settings.voiceChoice.missing')}</p>
    {/if}
  </div>
</div>

<style>
  .text {
    margin: var(--space-2) 0 0;
  }
</style>
