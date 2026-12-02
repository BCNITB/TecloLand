<script lang="ts">
  import {
    pickSpeedText,
    speedTextsFor,
    timeLimitMs,
    TIME_LIMITS,
    type SpeedResult as Result,
    type SpeedText,
  } from '../../core/speedTest';
  import { routeHref } from '../../core/router/router';
  import { settings } from '../../core/settings';
  import { profiles } from '../../core/storage';
  import { getLocale, t, tn } from '../../i18n';
  import Button from '../components/Button.svelte';
  import OptionGroup from '../components/OptionGroup.svelte';
  import ScreenLayout from '../components/ScreenLayout.svelte';
  import SpeedPlay from '../speedTest/SpeedPlay.svelte';
  import SpeedResult from '../speedTest/SpeedResult.svelte';

  // Textos del idioma de la interfaz y la edad elegida; si no hay de esa edad, todos.
  const texts = () => {
    const locale = getLocale();
    const byAge = speedTextsFor(locale, settings.get().ageLevel);
    return byAge.length > 0 ? byAge : speedTextsFor(locale);
  };

  let text = $state.raw<SpeedText | undefined>(pickSpeedText(texts()));
  /** 0 = sin límite (`OptionGroup` no admite `null`). */
  let minutes = $state(0);
  let done = $state.raw<{ result: Result; newBest: boolean } | null>(null);
  /** Cambia en cada intento: monta una prueba nueva. */
  let round = $state(0);

  const noLimits = $derived(settings.get().noTimeLimits);
  const limitMs = $derived(timeLimitMs(minutes === 0 ? null : (minutes as 1 | 2 | 3), noLimits));
  const limitOptions = $derived([
    { value: 0, label: t('speedTest.limit.none') },
    ...TIME_LIMITS.map((value) => ({ value, label: tn('speedTest.limit.minutes', value) })),
  ]);
  const best = $derived(done ? profiles.get().active?.speedBests[done.result.text.lang] : undefined);

  function ondone(result: Result) {
    done = { result, newBest: profiles.recordSpeed(result, result.text.lang) };
  }

  function again(other: boolean) {
    if (other) text = pickSpeedText(texts(), text?.id) ?? text;
    done = null;
    round += 1;
  }
</script>

<ScreenLayout route="speedTest">
  {#if !text}
    <p>{t('speedTest.empty')}</p>
    <Button href={routeHref('lessons')}>{t('lesson.back')}</Button>
  {:else if done}
    <SpeedResult {...done} {best} onrepeat={() => again(false)} onother={() => again(true)} />
  {:else}
    {#if !noLimits}
      <OptionGroup
        legend={t('speedTest.limit')}
        options={limitOptions}
        value={minutes}
        onchange={(value) => (minutes = value)}
      />
    {/if}
    {#key round}
      <SpeedPlay {text} {limitMs} {ondone} />
    {/key}
  {/if}
</ScreenLayout>
