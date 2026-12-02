<script lang="ts">
  import { onMount } from 'svelte';
  import { routeHref } from '../../core/router/router';
  import { SETTING_OPTIONS, SETTING_RANGES, settings } from '../../core/settings';
  import type { VoiceChoice } from '../../core/settings/model';
  import { clipMessage, voice } from '../../core/voice';
  import { t } from '../../i18n';
  import Button from '../components/Button.svelte';
  import Card from '../components/Card.svelte';
  import Dialog from '../components/Dialog.svelte';
  import OptionGroup from '../components/OptionGroup.svelte';
  import RangeField from '../components/RangeField.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import Toggle from '../components/Toggle.svelte';
  import VoiceField from '../components/VoiceField.svelte';
  import CarPicker from '../games/CarPicker.svelte';
  import GameSettings from '../games/GameSettings.svelte';
  import ThemePicker from '../games/ThemePicker.svelte';
  import LocaleField from '../profile/LocaleField.svelte';

  let current = $state.raw(settings.get());
  let persistent = $state(settings.isPersistent());
  let asking = $state(false);
  let status = $state('');

  onMount(() =>
    settings.subscribe((next) => {
      current = next;
      persistent = settings.isPersistent();
      status = '';
    }),
  );

  const themes = $derived(
    SETTING_OPTIONS.theme.map((value) => ({ value, label: t(`settings.theme.${value}`) })),
  );
  const fonts = $derived(
    SETTING_OPTIONS.font.map((value) => ({ value, label: t(`settings.font.${value}`) })),
  );
  const motions = $derived(
    SETTING_OPTIONS.motion.map((value) => ({ value, label: t(`settings.motion.${value}`) })),
  );

  const objectScales = $derived(
    SETTING_OPTIONS.objectScale.map((value) => ({ value, label: t(`settings.objectScale.${value}`) })),
  );
  const ages = $derived(
    SETTING_OPTIONS.ageLevel.map((value) => ({ value, label: t(`settings.ageLevel.${value}`) })),
  );

  /** Solo cambia la del idioma en uso. */
  function chooseVoice(choice: VoiceChoice | null) {
    settings.set({ voices: { ...current.voices, [current.locale]: choice ?? undefined } });
  }

  function reset() {
    settings.reset();
    asking = false;
    status = t('settings.reset.done');
  }
</script>

<ScreenLayout route="settings">
  <div role="status">
    {#if !persistent}<p>{t('settings.notSaved')}</p>{/if}
  </div>

  <Card title={t('profile.locale')}>
    <LocaleField value={current.locale} onchange={(locale) => settings.set({ locale })} />
  </Card>

  <Card title={t('settings.look')}>
    <OptionGroup
      legend={t('settings.theme')}
      options={themes}
      value={current.theme}
      onchange={(theme) => settings.set({ theme })}
    />
    <RangeField
      label={t('settings.textScale')}
      value={current.textScale}
      range={SETTING_RANGES.textScale}
      onchange={(textScale) => settings.set({ textScale })}
    >
      {#snippet preview(scale)}
        <span class="sample" aria-hidden="true" style:--sample={scale}>{t('app.name')}</span>
      {/snippet}
    </RangeField>
    <OptionGroup
      legend={t('settings.font')}
      options={fonts}
      value={current.font}
      onchange={(font) => settings.set({ font })}
    />
    <OptionGroup
      legend={t('settings.motion')}
      options={motions}
      value={current.motion}
      onchange={(motion) => settings.set({ motion })}
    />
  </Card>

  <Card title={t('settings.sound')}>
    <Toggle
      label={t('settings.voiceOn')}
      checked={current.voiceOn}
      onchange={(voiceOn) => settings.set({ voiceOn })}
    />
    <VoiceField value={current.voices[current.locale] ?? null} onchange={chooseVoice} />
    <RangeField
      label={t('settings.voiceRate')}
      value={current.voiceRate}
      range={SETTING_RANGES.voiceRate}
      onchange={(voiceRate) => settings.set({ voiceRate })}
    />
    <RangeField
      label={t('settings.voicePitch')}
      value={current.voicePitch}
      range={SETTING_RANGES.voicePitch}
      onchange={(voicePitch) => settings.set({ voicePitch })}
    />
    <RangeField
      label={t('settings.voiceVolume')}
      value={current.voiceVolume}
      range={SETTING_RANGES.voiceVolume}
      onchange={(voiceVolume) => settings.set({ voiceVolume })}
    />
    <div class="row">
      <Button variant="secondary" onclick={() => void voice.say(clipMessage('ui.sample'), 'urgent')}>
        {t('settings.voiceSample')}
      </Button>
      <Button variant="secondary" href={routeHref('voiceTest')}>{t('settings.voiceTest')}</Button>
      <Button variant="secondary" href={routeHref('keyTest')}>{t('settings.keyTest')}</Button>
    </div>
    <Toggle
      label={t('settings.soundsOn')}
      checked={current.soundsOn}
      onchange={(soundsOn) => settings.set({ soundsOn })}
    />
    <RangeField
      label={t('settings.effectsVolume')}
      value={current.effectsVolume}
      range={SETTING_RANGES.effectsVolume}
      onchange={(effectsVolume) => settings.set({ effectsVolume })}
    />
    <Toggle
      label={t('settings.musicOn')}
      checked={current.musicOn}
      onchange={(musicOn) => settings.set({ musicOn })}
    />
    <RangeField
      label={t('settings.musicVolume')}
      value={current.musicVolume}
      range={SETTING_RANGES.musicVolume}
      onchange={(musicVolume) => settings.set({ musicVolume })}
    />
    <Toggle
      label={t('settings.screenReaderMode')}
      checked={current.screenReaderMode}
      onchange={(screenReaderMode) => settings.set({ screenReaderMode })}
    />
  </Card>

  <Card title={t('settings.pace')}>
    <p>{t('settings.timeHelp')}</p>
    <Toggle
      label={t('settings.noTimeLimits')}
      checked={current.noTimeLimits}
      onchange={(noTimeLimits) => settings.set({ noTimeLimits })}
    />
  </Card>

  <Card title={t('games.title')}>
    <GameSettings {current} />
    <CarPicker />
    <ThemePicker />
    <div class="row">
      <Button variant="secondary" href={routeHref('gameDemo')}>{t('settings.gameDemo')}</Button>
    </div>
  </Card>

  <Button variant="secondary" onclick={() => (asking = true)}>{t('settings.reset')}</Button>
  <p role="status">{status}</p>

  <Dialog bind:open={asking} title={t('settings.reset.title')}>
    <p>{t('settings.reset.text')}</p>
    {#snippet actions()}
      <Button variant="secondary" onclick={() => (asking = false)}>{t('settings.reset.cancel')}</Button>
      <Button onclick={reset}>{t('settings.reset.confirm')}</Button>
    {/snippet}
  </Dialog>
</ScreenLayout>

<style>
  /* Como se verá el texto, sin mover el deslizador mientras se arrastra. */
  .sample {
    grid-column: 1 / -1;
    font-size: calc(1rem / var(--text-scale) * var(--sample));
  }

  .row {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-3);
  }
</style>
